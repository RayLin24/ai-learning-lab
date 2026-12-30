// 本地课程与静态产物检查。先运行 npm run build，再运行 node scripts/check.mjs [检查项]。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const load = (p) => import(pathToFileURL(path.resolve(p)).href);
const { lessons } = await load('src/data/lessons/index.ts');
const { tracks } = await load('src/data/tracks.ts');
const original = ['gradient-descent', 'knn', 'kmeans', 'backprop', 'convolution', 'activations',
  'bpe', 'attention', 'sampling', 'react-loop', 'rag', 'context-memory'];
const added = ['ai-family', 'features-labels', 'rules-overfit'];
const expected = [...original, ...added];

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name).split(path.sep).join('/');
    return e.isDirectory() ? walk(p) : [p];
  });
}

const registry = fs.readFileSync('src/labs/index.ts', 'utf8');
const body = registry.split('export const labRegistry')[1] ?? '';
const labs = [...body.matchAll(/^\s*'?([a-z0-9-]+)'?\s*:\s*(\w+)\s*,?\s*$/gm)]
  .map((m) => ({ slug: m[1], component: m[2] }));

const checks = {
  core() {
    const mapped = new Set(labs.map((l) => l.slug));
    const complete = lessons.filter((l) => mapped.has(l.slug) && l.intuition.length &&
      l.mentalModel && l.python && l.pythonNotes.length && l.quiz.length >= 3);
    assert.equal(complete.length, lessons.length, '存在不完整或未注册实验台的课程');
    for (const slug of original) assert(lessons.some((l) => l.slug === slug), '已发布课程缺失: ' + slug);
    for (const slug of added) assert(lessons.some((l) => l.slug === slug), '新增前置课缺失: ' + slug);
    assert.equal(lessons.length, expected.length, '课程总数应为 ' + expected.length);
    console.log('core:', complete.length + '/' + lessons.length, 'complete lessons;', original.length,
      'original slugs retained;', added.length, 'beginner lessons present');
  },
  course() {
    const ids = new Set();
    assert.equal(new Set(lessons.map((l) => l.slug)).size, lessons.length, '课程 slug 重复');
    assert.equal(new Set(lessons.map((l) => l.index)).size, lessons.length, '课程序号重复');
    for (const l of lessons) {
      assert(tracks.some((t) => t.id === l.trackId), '未知学习路径: ' + l.slug);
      assert(l.title && l.summary && l.intuition.length && l.mentalModel && l.python &&
        l.pythonNotes.length && l.quiz.length >= 3, '课程内容不完整: ' + l.slug);
      for (const q of l.quiz) {
        assert(!ids.has(q.id), '题目 id 重复: ' + q.id);
        ids.add(q.id);
        assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length && q.explanation,
          '题目答案或解析无效: ' + q.id);
        assert.equal(new Set(q.options).size, q.options.length, '选项重复: ' + q.id);
      }
    }
    const py = spawnSync('python3', ['-c',
      'import ast,json,sys\nfor slug,code in json.load(sys.stdin):\n ast.parse(code,filename=slug)'],
      { input: JSON.stringify(lessons.map((l) => [l.slug, l.python])), encoding: 'utf8' });
    assert.equal(py.status, 0, py.stderr || String(py.error));
    for (const slug of [...added, 'knn', 'kmeans', 'gradient-descent']) {
      const lesson = lessons.find((item) => item.slug === slug);
      assert(lesson?.teach?.storyPanels?.length && lesson.teach.scrollySteps?.length && lesson.teach.challenge,
        '缺少通用教学组件数据: ' + slug);
    }
    console.log('course:', tracks.length, 'tracks,', lessons.length, 'lessons,', ids.size,
      'valid quiz questions,', lessons.length, 'Python examples parsed');
  },
  labs() {
    assert.deepEqual(labs.map((l) => l.slug).sort(), lessons.map((l) => l.slug).sort(), '课程与实验注册表不一致');
    assert.equal(labs.length, expected.length, '注册实验数应为 ' + expected.length);
    for (const slug of expected) assert(labs.some((l) => l.slug === slug), '实验未注册: ' + slug);
    for (const l of labs) {
      const m = registry.match(new RegExp('import \\{ ' + l.component + " \\} from './(\\w+\\.tsx)'"));
      assert(m, '缺少实验导入: ' + l.component);
      const source = fs.readFileSync('src/labs/' + m[1], 'utf8');
      assert(source.includes('<LabChrome') && source.includes('<PlayButtons'), '缺少共享控件: ' + m[1]);
    }
    console.log('labs:', labs.length + '/' + lessons.length, 'registered with LabChrome and PlayButtons;',
      tracks.map((t) => t.id + '=' + lessons.filter((l) => l.trackId === t.id).length).join(' '));
  },
  async progress() {
    const store = new Map();
    const previous = { localStorage: globalThis.localStorage, window: globalThis.window };
    globalThis.localStorage = {
      getItem: (k) => store.has(k) ? store.get(k) : null,
      setItem: (k, v) => store.set(k, String(v)),
    };
    globalThis.window = new EventTarget();
    try {
      const p = await load('src/lib/progress.ts');
      let events = 0;
      globalThis.window.addEventListener('ai-lab-progress', () => events++);
      let passed = 0;
      const test = (fn) => { fn(); passed++; };
      p.setLessonLearned('gradient-descent', true);
      test(() => assert.equal(p.countLearned(['gradient-descent'], p.loadProgress()), 1));
      test(() => assert(store.has('ai-lab-progress-v1')));
      p.setLessonLearned('gradient-descent', false);
      test(() => assert.equal(p.countLearned(['gradient-descent'], p.loadProgress()), 0));
      test(() => assert.equal(events, 2));
      store.set('ai-lab-progress-v1', '{broken');
      test(() => assert.deepEqual(p.loadProgress(), {}));
      console.log('progress:', passed + '/5 passed');
    } finally {
      globalThis.localStorage = previous.localStorage;
      globalThis.window = previous.window;
    }
  },
  static() {
    const network = /\bfetch\s*\(|XMLHttpRequest|new\s+WebSocket|new\s+EventSource|sendBeacon\s*\(|import\.meta\.env|process\.env/;
    for (const f of [...walk('src'), 'index.html']) {
      assert(!network.test(fs.readFileSync(f, 'utf8')), '发现运行时网络或环境变量依赖: ' + f);
    }
    const html = fs.readFileSync('dist/index.html', 'utf8');
    const assets = [...html.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1]);
    assert(assets.length > 0, '构建产物缺少入口资源');
    for (const a of assets) assert(fs.existsSync(path.join('dist', a)), '缺少资源: ' + a);
    const files = walk('dist');
    assert(!files.some((f) => f.endsWith('.map')), '构建产物包含 source map');
    console.log('static:', files.length, 'files,', assets.length, 'entry assets present, 0 runtime network/env dependencies');
  },
  security() {
    const files = fs.readdirSync('.', { withFileTypes: true })
      .filter((e) => !['node_modules', '.git'].includes(e.name))
      .flatMap((e) => e.isDirectory() ? walk(e.name) : [e.name]);
    const rules = [
      ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ['token', /\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{16,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{30,})\b/],
      ['credential', /(?:api[_-]?key|secret|password|passwd|access[_-]?token)\s*["']?\s*[:=]\s*["'][^"']{6,}["']/i],
      ['internal path', /\/(?:workspace|home|Users|root)\/[A-Za-z0-9_.-]+/],
    ];
    const problems = [];
    for (const f of files) {
      if (/(^|\/)(\.env(?:\..*)?|[^/]+\.(?:pem|key|p12|pfx))$/.test(f)) problems.push(f + ': sensitive file');
      fs.readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        for (const [name, re] of rules) if (re.test(line)) problems.push(f + ':' + (i + 1) + ': ' + name);
        if (f === 'package-lock.json') return;
        for (const m of line.matchAll(/(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?![\w.])/g)) {
          if (m[0].split('.').every((x) => Number(x) <= 255) && m[0] !== '127.0.0.1') {
            problems.push(f + ':' + (i + 1) + ': IP address');
          }
        }
      });
    }
    assert.deepEqual(problems, [], problems.join('\n'));
    console.log('security:', files.length, 'files scanned (including dist if present), 0 findings');
  },
};

const selected = process.argv[2] ?? 'all';
assert(selected === 'all' || Object.hasOwn(checks, selected), '未知检查项: ' + selected);
for (const [name, check] of Object.entries(checks)) {
  if (selected === 'all' || selected === name) await check();
}
