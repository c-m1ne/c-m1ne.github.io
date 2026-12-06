import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Ico, P } from './Icons'
import { SearchBox } from './SearchBox'

const HUBS = [
  { to: '/', label: '홈', d: P.home, end: true },
  { to: '/pipeline', label: '파이프라인', d: P.pipeline },
  { to: '/monitor', label: '모니터', d: P.monitor },
  { to: '/manage', label: '관리', d: P.manage },
]

const TITLES: Record<string, string> = {
  '/': '홈',
  '/pipeline': '파이프라인',
  '/monitor': '모니터',
  '/manage': '관리',
}

export function Shell() {
  const { pathname } = useLocation()
  const title = pathname.startsWith('/doc/') ? '문서' : (TITLES[pathname] ?? '')

  return (
    <div className="shell">
      <header className="top">
        <div className="top-l">
          <span className="brand">Min Portfolio</span>
          <span className="top-sep" />
          <span className="top-page">{title}</span>
        </div>
        <SearchBox />
        <div className="top-r">
          <NavLink to="/manage" className="avatar" aria-label="관리" title="관리">
            M
          </NavLink>
        </div>
      </header>
      <nav className="rail" aria-label="허브">
        {HUBS.map((h) => (
          <NavLink key={h.to} to={h.to} end={h.end} aria-label={h.label} title={h.label} className={({ isActive }) => (isActive ? 'rail-i on' : 'rail-i')}>
            <Ico d={h.d} size={20} box={24} width={1.7} />
          </NavLink>
        ))}
      </nav>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}
