import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Ico, P } from '../components/Icons'
import { PROFILE } from '../data/profile'
import { docById } from '../lib/content'

type Section = 'link' | 'rt' | 'cred' | 'param'

interface Cell {
  node: ReactNode
  bold?: boolean
  muted?: boolean
  /** 상태 점 색 */
  dot?: string
}

const OK = '#107C10'
const AMBER = '#8F6F00'

const txt = (t: string, o: Partial<Cell> = {}): Cell => ({ node: t, ...o })

const docLink = (id: string): ReactNode => {
  const d = docById(id)
  return d ? (
    <Link to={`/pipeline?rec=${id}`} className="cell-link">
      {d.title}
    </Link>
  ) : (
    id
  )
}

const withSep = (nodes: ReactNode[]): ReactNode => (
  <>
    {nodes.map((n, i) => (
      <span key={i}>
        {i > 0 && ', '}
        {n}
      </span>
    ))}
  </>
)

interface Page {
  title: string
  cols: string
  head: string[]
  rows: Cell[][]
  btn?: { label: string; href: string }
}

function pages(): Record<Section, Page> {
  const ext = (href: string, label: string): ReactNode => (
    <a href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  )
  return {
    link: {
      title: '연락처',
      cols: '160px minmax(0,1fr)',
      head: ['이름', '주소'],
      btn: { label: 'GitHub 열기 ↗', href: PROFILE.github },
      rows: [
        [txt('GitHub', { bold: true }), { node: ext(PROFILE.github, PROFILE.github.replace('https://', '')) }],
        ...PROFILE.emails.map((m): Cell[] => [txt('이메일', { bold: true }), { node: <a href={`mailto:${m}`}>{m}</a> }]),
        [txt('전화번호', { bold: true }), { node: <a href={`tel:${PROFILE.phone.replace(/-/g, '')}`}>{PROFILE.phone}</a> }],
      ],
    },
    rt: {
      title: '기술 스택',
      cols: 'minmax(0,1fr) 130px minmax(0,1.6fr) 110px',
      head: ['기술', '사용 경험', '근거', '상태'],
      rows: [
        [txt('C# / .NET', { bold: true }), txt('실무'), { node: withSep(['회사', docLink('csharp')]) }, txt('사용 중', { dot: OK })],
        [txt('React / TypeScript', { bold: true }), txt('개인 프로젝트'), txt('이 포트폴리오 사이트'), txt('사용 중', { dot: OK })],
        [txt('SQL', { bold: true }), txt('실습 프로젝트'), { node: withSep([docLink('sql-postgresql'), docLink('azure-sql-database')]) }, txt('사용 중', { dot: OK })],
      ],
    },
    cred: {
      title: '자격증',
      cols: 'minmax(0,1.6fr) minmax(0,1fr) 120px',
      head: ['이름', '발급 기관', '상태'],
      rows: [
        [txt('Microsoft DP-900 (Azure Data Fundamentals)', { bold: true }), txt('Microsoft'), txt('취득', { dot: OK })],
        [txt('SQLD (SQL 개발자)', { bold: true }), txt('한국데이터산업진흥원'), txt('시험 전', { dot: AMBER })],
      ],
    },
    param: {
      title: '프로필',
      cols: '180px minmax(0,1fr)',
      head: ['항목', '값'],
      rows: [
        [txt('이름', { bold: true }), txt(PROFILE.name)],
        [txt('지원 직무', { bold: true }), txt(PROFILE.roles)],
        [txt('주력 기술', { bold: true }), txt(PROFILE.mainTech)],
        ...(PROFILE.region ? [[txt('지역', { bold: true }), txt(PROFILE.region)] as Cell[]] : []),
        ...(PROFILE.status ? [[txt('상태', { bold: true }), txt(PROFILE.status)] as Cell[]] : []),
      ],
    },
  }
}

const GROUPS: { t: string; items: { s: Section; t: string; d: string }[] }[] = [
  { t: '연결', items: [{ s: 'link', t: '연락처', d: P.link }, { s: 'rt', t: '기술 스택', d: P.stack }] },
  { t: '작성', items: [{ s: 'param', t: '프로필', d: P.lines }] },
  { t: '보안', items: [{ s: 'cred', t: '자격증', d: P.shield }] },
]

export function Manage() {
  const [sp, setSp] = useSearchParams()
  const sec = (['link', 'rt', 'cred', 'param'].includes(sp.get('s') ?? '') ? sp.get('s') : 'link') as Section
  const page = pages()[sec]

  return (
    <div className="split">
      <aside className="sidenav">
        <div className="sidenav-h">관리</div>
        {GROUPS.flatMap((g) => g.items).map((n) => (
          <button key={n.s} type="button" className={sec === n.s ? 'nav-i on' : 'nav-i'} aria-current={sec === n.s ? 'page' : undefined} onClick={() => setSp({ s: n.s })}>
            <Ico d={n.d} size={14} width={1.4} />
            {n.t}
          </button>
        ))}
      </aside>
      <div className="page pad">
        <div className="sec-head">
          <h1 className="h-page">{page.title}</h1>
          {page.btn && (
            <a className="btn" href={page.btn.href} target="_blank" rel="noreferrer">
              {page.btn.label}
            </a>
          )}
        </div>
        <div className="table t-manage" style={{ ['--cols' as string]: page.cols }}>
          <div className="tr th">
            {page.head.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
          {page.rows.map((r, i) => (
            <div key={i} className="tr">
              {r.map((c, j) => (
                <span key={j} className="cell" style={{ fontWeight: c.bold ? 600 : 400, color: c.muted ? '#605E5C' : undefined }}>
                  {c.dot && <i className="dot" style={{ background: c.dot }} />}
                  {c.node}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
