import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { Ico, P } from './Icons'
import { SearchBox } from './SearchBox'

const HUBS = [
  { to: '/', label: '홈', d: P.home, end: true },
  { to: '/pipeline', label: '파이프라인', d: P.pipeline },
]

const TITLES: Record<string, string> = {
  '/': '홈',
  '/pipeline': '파이프라인',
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
          <span className="avatar" aria-hidden="true">
            M
          </span>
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
