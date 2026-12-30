import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <main className="page">
      <h1>没有这个页面</h1>
      <p className="lead">可以回到首页，或从 5 阶段学习路线进入已上线课程。</p>
      <div className="hero-actions">
        <Link className="solid-btn" to="/">
          回到首页
        </Link>
        <Link className="ghost-btn" to="/roadmap">
          查看学习路线
        </Link>
      </div>
    </main>
  )
}
