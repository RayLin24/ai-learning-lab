import { NavLink, Outlet } from 'react-router-dom'
import { lessons } from '../data/lessons/index.ts'
import { countLearned } from '../lib/progress.ts'
import { useProgress } from '../hooks/useProgress.ts'

export function Layout() {
  const { progress } = useProgress()
  const learned = countLearned(
    lessons.map((lesson) => lesson.slug),
    progress,
  )

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 11c2.4-5 4.2-5 6 0s3.6 5 6 0" stroke="#f6f4ef" strokeWidth="1.6" />
              <circle cx="8" cy="5" r="1.4" fill="#5eead4" />
            </svg>
          </span>
          <span>
            AI 交互学习实验室
            <small>大白话 · 可调实验 · 本地进度</small>
          </span>
        </NavLink>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            首页
          </NavLink>
          <NavLink to="/roadmap" className={({ isActive }) => (isActive ? 'active' : '')}>
            学习路线
          </NavLink>
          <span className="pill">
            已学 {learned} / {lessons.length}
          </span>
        </nav>
      </header>
      <Outlet />
      <footer className="footer">
        <p>全部课程在浏览器本地运行，进度保存在 localStorage。无需登录，也无需 API Key。</p>
        <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">
          渝ICP备2021012411号-2
        </a>
      </footer>
    </div>
  )
}
