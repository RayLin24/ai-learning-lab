# AGENTS.md

「AI 交互学习实验室」给想从零学 AI 的人用：课程和实验都在浏览器里跑，不用登录，也不用 API Key。

## 验收命令

宣称完成前，按 `.cursor/skills/project-goals/SKILL.md` 运行对应命令，并贴出真实输出。先 `npm run build`，再跑 `node scripts/check.mjs`。

```bash
npm run lint
npm run build
node scripts/check.mjs
```

页面、路由与构建：`npm run lint && npm run build && node scripts/check.mjs static`

## 核心 Skill

只读对应文件，不要把 Skill 全文复制进本文件。Cursor、Claude Code、Codex 等工具改仓库前先打开这些路径。

- `.cursor/skills/design-principles/SKILL.md`
  新增课程、修改交互实验台、进度存储或构建方式时使用。

- `.cursor/skills/project-goals/SKILL.md`
  评估改动及汇报完成前使用。

- `.cursor/skills/empirical-research/SKILL.md`
  引入新课程、实验、依赖，或改变存储与构建方式前使用。
