import { Link, useParams } from 'react-router-dom'
import { CodeBlock } from '../components/CodeBlock.tsx'
import { Quiz } from '../components/Quiz.tsx'
import {
  AdvancedDrawer,
  AnalogyBox,
  LessonStepper,
  PitfallTip,
  PredictChallenge,
  ScrollySteps,
  StoryIntro,
} from '../components/teach/index.ts'
import { LessonAnalogyArt, LessonScrollyVisual, LessonStoryPanel } from '../components/teach/LessonVisuals.tsx'
import { getLesson, neighborLessons } from '../data/lessons/index.ts'
import { stageForSlug } from '../data/stages.ts'
import { getTrack } from '../data/tracks.ts'
import { useProgress } from '../hooks/useProgress.ts'
import { labRegistry } from '../labs/index.ts'
import type { Lesson } from '../types.ts'

function LessonFooterNav({
  lesson,
  prev,
  next,
  isLearned,
  toggle,
}: {
  lesson: Lesson
  prev?: Lesson
  next?: Lesson
  isLearned: boolean
  toggle: (slug: string) => void
}) {
  return (
    <section className="block lesson-nav">
      <div className="btn-row">
        {prev ? (
          <Link className="ghost-btn" to={`/lesson/${prev.slug}`}>
            上一课 · {prev.title}
          </Link>
        ) : (
          <Link className="ghost-btn" to="/roadmap">
            返回路线
          </Link>
        )}
        {next ? (
          <Link className="ghost-btn" to={`/lesson/${next.slug}`}>
            下一课 · {next.title}
          </Link>
        ) : (
          <Link className="ghost-btn" to="/">
            回到首页
          </Link>
        )}
      </div>
      <button type="button" className="solid-btn" onClick={() => toggle(lesson.slug)}>
        {isLearned ? '取消已学标记' : '标记为已学'}
      </button>
    </section>
  )
}

export function LessonPage() {
  const { slug = '' } = useParams()
  const lesson = getLesson(slug)
  const { learned, toggle } = useProgress()

  if (!lesson) {
    return (
      <main className="page">
        <h1>没有找到这节课</h1>
        <Link to="/roadmap">返回学习路线</Link>
      </main>
    )
  }

  const track = getTrack(lesson.trackId)
  const stage = stageForSlug(lesson.slug)
  const Lab = labRegistry[lesson.slug]
  const { prev, next } = neighborLessons(lesson.slug)
  const isLearned = learned(lesson.slug)
  const teach = lesson.teach

  return (
    <main className="page lesson-layout" key={lesson.slug}>
      <section className="lesson-hero" style={{ ['--accent' as string]: stage?.accent ?? track.accent }}>
        <div className="kicker">
          {stage ? `阶段 ${stage.order} · ${stage.title}` : track.title} · {lesson.english}
        </div>
        <h1>{lesson.title}</h1>
        <p className="lead">{lesson.summary}</p>
        <div className="meta-row">
          <span className="pill">{lesson.minutes} 分钟</span>
          <span className={`pill ${isLearned ? 'done' : ''}`}>{isLearned ? '已学' : '未标记'}</span>
        </div>
      </section>

      {teach ? (
        <>
          <LessonStepper
            items={[
              { id: 'story', label: '故事' },
              { id: 'intuition', label: '直觉' },
              { id: 'steps', label: '分步' },
              { id: 'challenge', label: '挑战' },
              { id: 'lab', label: '实验' },
              { id: 'advanced', label: '进阶' },
              { id: 'quiz', label: '小测' },
            ]}
          />

          <StoryIntro
            title={teach.storyTitle}
            panels={teach.storyPanels}
            renderPanel={(panel) => <LessonStoryPanel slug={lesson.slug} panel={panel} />}
          />

          <section className="block">
            <h2>大白话直觉</h2>
            <AnalogyBox
              title={teach.analogyTitle}
              text={lesson.mentalModel}
              illustration={<LessonAnalogyArt slug={lesson.slug} />}
            />
            <div className="prose">
              {lesson.intuition.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <ScrollySteps
            title={teach.scrollyTitle}
            steps={teach.scrollySteps}
            renderVisual={(step) => <LessonScrollyVisual slug={lesson.slug} step={step} />}
          />

          <PredictChallenge key={teach.challenge.id} lessonSlug={lesson.slug} spec={teach.challenge} />

          <section className="block" id="lab">
            <h2>交互实验台</h2>
            <p className="hint">计算都在你的浏览器里跑。先点播放或下一步，再改参数。</p>
            {Lab ? <Lab /> : <p className="warn">实验台尚未注册。</p>}
            <PitfallTip>{teach.pitfall}</PitfallTip>
          </section>

          <AdvancedDrawer>
            {lesson.formula ? <p className="formula">{lesson.formula}</p> : null}
            <h2>极简 Python 代码工坊</h2>
            <CodeBlock code={lesson.python} />
            <ul className="notes">
              {lesson.pythonNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </AdvancedDrawer>
        </>
      ) : (
        <>
          <section className="block">
            <h2>大白话直觉</h2>
            <div className="prose">
              {lesson.intuition.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="model">{lesson.mentalModel}</p>
            {lesson.formula ? <p className="formula">{lesson.formula}</p> : null}
          </section>

          <section className="block">
            <h2>交互实验台</h2>
            <p className="hint">计算都在你的浏览器里跑。先点播放或下一步，再改参数。</p>
            {Lab ? <Lab /> : <p className="warn">实验台尚未注册。</p>}
          </section>

          <section className="block">
            <h2>极简 Python 代码工坊</h2>
            <CodeBlock code={lesson.python} />
            <ul className="notes">
              {lesson.pythonNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className="block" id={teach ? 'quiz' : undefined}>
        <h2>随堂小测</h2>
        <Quiz questions={lesson.quiz} />
      </section>

      <LessonFooterNav lesson={lesson} prev={prev} next={next} isLearned={isLearned} toggle={toggle} />
    </main>
  )
}
