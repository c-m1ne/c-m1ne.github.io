import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ico, P } from '../components/Icons'
import { ACTIVITIES } from '../data/activities'
import { activityPeriod, docs, recs } from '../lib/content'
import { fmtPeriod } from '../lib/format'
import { TECH_GROUPS, countGroups, docHasGroup } from '../lib/tech'

type View = 'runs' | 'metrics'

const LANES = [
  { id: 'act_01', l: 0, w: 38 },
  { id: 'act_02', l: 40, w: 34 },
  { id: 'act_03', l: 76, w: 16 },
  { id: 'act_04', l: 92, w: 8 },
] as const

export function Monitor() {
  const [view, setView] = useState<View>('runs')
  const [f, setF] = useState('전체')

  const chips = useMemo(() => ['전체', ...TECH_GROUPS.map((g) => g.label).filter((l) => docs.some((d) => docHasGroup(d, l))).slice(0, 8)], [])
  const shown = docs.filter((d) => f === '전체' || docHasGroup(d, f))
  const bars = countGroups(docs)
  const max = bars[0]?.n ?? 1

  return (
    <div className="split">
      <aside className="sidenav">
        <div className="sidenav-h">모니터</div>
        {[
          { v: 'runs' as View, t: '타임라인', d: P.timeline },
          { v: 'metrics' as View, t: '기술 통계', d: P.bars },
        ].map((n) => (
          <button key={n.v} type="button" className={view === n.v ? 'nav-i on' : 'nav-i'} aria-current={view === n.v ? 'page' : undefined} onClick={() => setView(n.v)}>
            <Ico d={n.d} size={14} width={1.4} />
            {n.t}
          </button>
        ))}
      </aside>

      <div className="page pad">
        {view === 'runs' ? (
          <>
            <h1 className="h-page">타임라인</h1>
            <div className="card gantt">
              <div className="g-row g-head">
                <span>활동</span>
                <span>왼쪽에서 오른쪽으로 이어지는 시기</span>
              </div>
              {LANES.map((ln) => {
                const a = ACTIVITIES.find((x) => x.id === ln.id)!
                const items = recs.filter((r) => r.activity === a.id && !r.draft)
                const np = items.filter((r) => r.kind === 'project').length
                const ns = items.filter((r) => r.kind === 'study').length
                const run = a.id === 'act_04'
                const per = activityPeriod(a.id)
                const outside = ln.w < 20
                return (
                  <div key={a.id} className="g-row">
                    <span className="g-name">
                      <b>{a.name}</b>
                      <small>{a.layer}</small>
                    </span>
                    <div className="g-track">
                      <div className={run ? 'g-bar run' : 'g-bar'} style={{ left: `${ln.l}%`, width: `${ln.w}%` }}>
                        {Array.from({ length: Math.min(np, 4) }).map((_, i) => (
                          <i key={`p${i}`} className="dot dot-p" />
                        ))}
                        {Array.from({ length: Math.min(ns, 10) }).map((_, i) => (
                          <i key={`s${i}`} className="dot dot-s" />
                        ))}
                        {!outside && <span className="g-label">{per ? fmtPeriod(per) : '입력 전'}</span>}
                      </div>
                      {outside && (
                        <span className="g-label out" style={{ right: `calc(${100 - ln.l}% + 8px)` }}>
                          {per ? fmtPeriod(per) : '입력 전'}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="sec-head mt">
              <h2 className="h-sec">
                전체 기록 <span className="muted n">{shown.length}개</span>
              </h2>
              <div className="chips" role="group" aria-label="기술 필터">
                {chips.map((c) => (
                  <button key={c} type="button" aria-pressed={f === c} className={f === c ? 'pill on' : 'pill'} onClick={() => setF(c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className="table t-mon">
              <div className="tr th">
                <span>이름</span>
                <span>활동</span>
                <span>기술</span>
                <span>실습</span>
                <span>설명</span>
              </div>
              {shown.map((d) => (
                <Link key={d.id} to={`/pipeline?rec=${d.id}`} className="tr">
                  <span className="cell-link ell">{d.title}</span>
                  <span className="muted sm">{ACTIVITIES.find((a) => a.id === d.activityId)?.name}</span>
                  <span className="tags">
                    {d.tech.slice(0, 3).map((t) => (
                      <span key={t} className="tag">
                        {t}
                      </span>
                    ))}
                    {d.tech.length > 3 && <span className="tag tag-more">+{d.tech.length - 3}</span>}
                  </span>
                  <span className="sm mono">{d.projects.length}개</span>
                  <span className="muted sm ell" title={d.summary}>
                    {d.summary}
                  </span>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <>
            <h1 className="h-page">기술 통계</h1>
            <div className="cards3">
              {[
                { label: '학습 문서', v: String(docs.length) },
                { label: '기술 묶음', v: String(bars.length) },
                { label: '가장 많이 나온 기술', v: bars[0]?.label ?? '-' },
              ].map((c) => (
                <div key={c.label} className="stat">
                  <span className="stat-l">{c.label}</span>
                  <span className="stat-v md">{c.v}</span>
                </div>
              ))}
            </div>
            <div className="card pad-card">
              <span className="card-t">기술별 문서 수</span>
              <div className="bars">
                {bars.map((b) => (
                  <div key={b.label} className="bar-row">
                    <span>{b.label}</span>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.round((b.n / max) * 100)}%` }} />
                    </div>
                    <span className="mono r">{b.n}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
