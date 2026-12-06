import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { DocFrame } from '../components/DocFrame'
import { ACTIVITIES } from '../data/activities'
import { docById, docUrl, docs } from '../lib/content'
import { fmtPeriod } from '../lib/format'
import { NotFound } from './NotFound'

export function DocPage() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const nav = useNavigate()
  const doc = docById(id)
  if (!doc) return <NotFound />

  const act = ACTIVITIES.find((a) => a.id === doc.activityId)
  const anchor = sp.get('s') ?? undefined
  const i = docs.findIndex((d) => d.id === doc.id)
  const prev = docs[i - 1]
  const next = docs[i + 1]

  return (
    <div className="docpage">
      <div className="docbar">
        <nav className="crumb" aria-label="위치">
          <Link to="/pipeline">파이프라인</Link>
          <span>/</span>
          <Link to={`/pipeline?rec=${doc.id}`}>{act?.name}</Link>
          <span>/</span>
          <b>{doc.title}</b>
        </nav>
        <div className="docbar-r">
          {doc.period && <span className="muted sm">{fmtPeriod(doc.period)}</span>}
          {prev && (
            <Link className="btn-s" to={`/doc/${prev.id}`} title={prev.title}>
              이전
            </Link>
          )}
          {next && (
            <Link className="btn-s" to={`/doc/${next.id}`} title={next.title}>
              다음
            </Link>
          )}
          <a className="btn-s" href={docUrl(doc.id, anchor)} target="_blank" rel="noreferrer">
            새 탭 ↗
          </a>
        </div>
      </div>
      <DocFrame docId={doc.id} anchor={anchor} title={doc.title} onNavigate={(d, a) => nav(`/doc/${d}${a ? `?s=${a}` : ''}`, { replace: true })} />
    </div>
  )
}
