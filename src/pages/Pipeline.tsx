import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as RPointerEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { DocFrame } from '../components/DocFrame'
import { Check, Ico, P, Spinner } from '../components/Icons'
import { ACTIVITIES, LAYER_COLOR } from '../data/activities'
import { PROFILE } from '../data/profile'
import { useRun } from '../hooks/useRun'
import { activityPeriod, docById, recsOf } from '../lib/content'
import { fmtPeriod } from '../lib/format'
import type { Rec } from '../types'

const BLUE = '#0078D4'
const OK = '#107C10'
const OR = '#CA5010'
const GREY = '#C8C6C4'

const ROW = 28
/** 캔버스 맨 위에서 첫 레코드 줄까지의 높이 */
const REC_OFFSET = 236
const PANE_MIN = 44
const SPLIT_MIN = 220
const SPLIT_MAX = 520

type Tab = 'rec' | 'out'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** 기본 출력 창 높이: 큰 화면은 380px, 작은 화면은 화면 높이에 맞춘다 */
const defaultPane = () => (window.innerWidth < 720 ? Math.round(window.innerHeight * 0.62) : window.innerHeight < 700 ? 300 : 380)

/** 크기가 바뀔 때마다 높이를 알려 준다 */
function useHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [h, setH] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setH(el.clientHeight))
    ro.observe(el)
    setH(el.clientHeight)
    return () => ro.disconnect()
  }, [])
  return [ref, h] as const
}

/** 끌어서 값을 바꾸는 가로 조절선 */
function useDrag(onMove: (value: number) => void, start: () => number) {
  return (e: RPointerEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    const x0 = e.clientX
    const v0 = start()
    const move = (ev: PointerEvent) => onMove(v0 + (ev.clientX - x0))
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
}

export function Pipeline() {
  const [sp] = useSearchParams()
  const nav = useNavigate()

  const byAct = useMemo(() => ACTIVITIES.map((a) => recsOf(a.id)), [])
  const where = useMemo(() => {
    const m = new Map<string, [number, number]>()
    byAct.forEach((list, i) => list.forEach((r, j) => m.set(r.key, [i, j])))
    return m
  }, [byAct])

  const [mainRef, mainH] = useHeight<HTMLElement>()
  const [canvasRef, canvasH] = useHeight<HTMLDivElement>()

  const initial = where.get(sp.get('rec') ?? '') ?? where.get('azure-databricks') ?? [2, 0]
  const [side, setSide] = useState(() => window.innerWidth >= 900)
  const [sel, setSel] = useState(initial[0])
  const [r, setR] = useState(initial[1])
  const [tab, setTab] = useState<Tab>('rec')
  const [filter, setFilter] = useState(-1)
  const [bp, setBp] = useState(-1)
  const [paneH, setPaneH] = useState(() => defaultPane())
  const [recW, setRecW] = useState(() => (window.innerWidth < 1100 ? 260 : 320))
  const [acc, setAcc] = useState({ proj: true, study: true, rt: false, link: false })
  const [q, setQ] = useState('')

  const run = useRun(ACTIVITIES.length)
  const running = run.st.running

  const paneMid = defaultPane()
  const paneMax = Math.max(PANE_MIN + 120, mainH - 36 - 40)
  const setPane = (v: number) => setPaneH(clamp(Math.round(v), PANE_MIN, paneMax))
  const openPane = () => setPaneH((h) => (h <= PANE_MIN + 4 ? paneMid : h))

  const pick = useCallback(
    (i: number, j: number) => {
      if (running) return
      setSel(i)
      setR(j)
      setTab('rec')
      setPaneH((h) => (h <= PANE_MIN + 4 ? paneMid : h))
    },
    [running, paneMid],
  )

  // 검색이나 다른 화면에서 ?rec=키 로 들어오면 그 레코드를 연다
  const recParam = sp.get('rec')
  useEffect(() => {
    const w = recParam ? where.get(recParam) : undefined
    if (w) pick(w[0], w[1])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recParam])

  // 안내 창은 몇 초 뒤 저절로 닫는다
  const toast = run.st.toast
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(run.closeToast, 4500)
    return () => window.clearTimeout(t)
  }, [toast, run.closeToast])

  const list = byAct[sel]
  const rr = Math.min(r, list.length - 1)
  const cur: Rec = list[rr]
  const act = ACTIVITIES[sel]

  const avail = Math.max(0, canvasH - REC_OFFSET)
  const maxVisible = Math.max(3, Math.floor(avail / ROW))

  const debug = () => {
    const stop = bp >= 0 ? bp : ACTIVITIES.length - 1
    run.start(
      stop,
      byAct.map((l) => l.length),
      ACTIVITIES.map((a) => a.name),
      (i) => {
        setSel(i)
        setR(0)
        setTab('out')
        openPane()
      },
    )
  }

  // ---- 왼쪽 리소스 목록 ------------------------------------------------------
  const inFilter = (i: number) => filter < 0 || filter === i
  const needle = q.trim().toLowerCase()
  const side_items = (kind: 'project' | 'study') =>
    byAct.flatMap((l, i) =>
      inFilter(i)
        ? l
            .map((rec, j) => ({ rec, i, j }))
            .filter((x) => x.rec.kind === kind && (!needle || x.rec.title.toLowerCase().includes(needle)))
        : [],
    )
  const projItems = side_items('project')
  const studyItems = side_items('study')

  const sections: { key: 'proj' | 'study' | 'rt' | 'link'; title: string; n: number }[] = [
    { key: 'proj', title: '프로젝트', n: projItems.length },
    { key: 'study', title: '공부', n: studyItems.length },
    { key: 'rt', title: '기술 스택', n: 3 },
    { key: 'link', title: '연락처', n: 3 },
  ]
  const allOpen = sections.every((s) => acc[s.key])

  const renderItem = (x: { rec: Rec; i: number; j: number }) => {
    const on = x.i === sel && x.j === rr && tab === 'rec'
    return (
      <button key={x.rec.key} type="button" className={`side-item${on ? ' on' : ''}${x.rec.draft ? ' draft' : ''}`} onClick={() => pick(x.i, x.j)} title={x.rec.title}>
        <Ico d={x.rec.kind === 'project' ? P.flow : P.note} size={13} width={1.4} color={x.rec.kind === 'project' ? BLUE : OR} />
        <span className="ell">{x.rec.title}</span>
      </button>
    )
  }

  // ---- 캔버스 ------------------------------------------------------------------
  const actStatus = (i: number) => {
    const ph = run.st.ph[i]
    const n = byAct[i].length
    if (ph === 'ok') return { t: `레코드 ${n}개`, c: OK }
    if (ph === 'running') return { t: `진행 중 ${Math.min(run.st.lit[i], n)}/${n}`, c: BLUE }
    if (ph === 'queued') return { t: '대기열', c: '#605E5C' }
    return { t: '대기', c: '#605E5C' }
  }

  const dragSplit = useDrag((v) => setRecW(clamp(Math.round(v), SPLIT_MIN, SPLIT_MAX)), () => recW)
  // 위로 끌면 높이가 커진다
  const dragPaneUp = (e: RPointerEvent) => {
    if (e.button !== 0) return
    e.preventDefault()
    const y0 = e.clientY
    const h0 = paneH
    const move = (ev: PointerEvent) => setPane(h0 - (ev.clientY - y0))
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  const mode = paneH <= PANE_MIN + 4 ? 'min' : paneH >= paneMax - 4 ? 'max' : 'mid'
  const big = paneH >= paneMax - 4
  const toggleBig = () => {
    if (big) {
      setPaneH(paneMid)
      setRecW(320)
    } else {
      setPane(paneMax)
      setRecW(SPLIT_MIN)
    }
  }

  const doc = cur.docId ? docById(cur.docId) : undefined
  const parentDoc = cur.parentId ? docById(cur.parentId) : undefined

  return (
    <div className="pl">
      {side ? (
        <aside className="pl-side" aria-label="리소스">
          <div className="side-h">
            <span>리소스</span>
            <button type="button" className="ibtn" onClick={() => setSide(false)} aria-label="리소스 접기" title="리소스 접기">
              <Ico d="M12 3 L7 8 L12 13 M8 3 L3 8 L8 13" size={16} />
            </button>
          </div>
          <div className="side-filter">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="이름으로 리소스 필터링" aria-label="리소스 필터" />
          </div>
          <div className="layer-chips">
            {[['전체', -1, BLUE], ...ACTIVITIES.map((a, i) => [a.layer, i, LAYER_COLOR[a.layer]] as const)].map(([t, i, c]) => {
              const on = filter === i
              return (
                <button key={String(t)} type="button" aria-pressed={on} className="lchip" style={{ borderColor: String(c), background: on ? String(c) : '#fff', color: on ? '#fff' : String(c) }} onClick={() => setFilter(on && i !== -1 ? -1 : (i as number))}>
                  {t}
                </button>
              )
            })}
          </div>
          <div className="side-scroll">
            {sections.map((s) => {
              const open = acc[s.key]
              return (
                <div key={s.key}>
                  <button type="button" className={`acc-h${open ? ' open' : ''}`} aria-expanded={open} onClick={() => setAcc((a) => ({ ...a, [s.key]: !a[s.key] }))}>
                    <span className="acc-t">
                      <svg width="12" height="12" viewBox="0 0 16 16" style={{ transform: `rotate(${open ? 90 : 0}deg)` }} aria-hidden="true">
                        <path d="M5 3 L11 8 L5 13" fill="none" stroke="#323130" strokeWidth="1.8" />
                      </svg>
                      {s.title}
                    </span>
                    <span className="count">{s.n}</span>
                  </button>
                  {open && (
                    <div className="acc-b">
                      {s.key === 'proj' && projItems.map(renderItem)}
                      {s.key === 'study' && studyItems.map(renderItem)}
                      {s.key === 'rt' &&
                        ['C# / .NET', 'React / TypeScript', 'SQL'].map((t) => (
                          <Link key={t} to="/manage?s=rt" className="side-item">
                            <Ico d={P.stack} size={13} width={1.4} color={BLUE} />
                            <span className="ell">{t}</span>
                          </Link>
                        ))}
                      {s.key === 'link' && (
                        <>
                          <a className="side-item" href={PROFILE.github} target="_blank" rel="noreferrer">
                            <Ico d={P.link} size={13} width={1.4} />
                            <span className="ell">GitHub</span>
                          </a>
                          <Link className="side-item" to="/manage?s=link">
                            <Ico d={P.link} size={13} width={1.4} />
                            <span className="ell">이메일</span>
                          </Link>
                          <Link className="side-item" to="/manage?s=link">
                            <Ico d={P.link} size={13} width={1.4} />
                            <span className="ell">전화번호</span>
                          </Link>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
            <div className="side-foot">
              <button type="button" className="linkbtn" onClick={() => setAcc({ proj: !allOpen, study: !allOpen, rt: !allOpen, link: !allOpen })}>
                {allOpen ? '모두 접기' : '모두 펼치기'}
              </button>
            </div>
          </div>
        </aside>
      ) : (
        <div className="pl-side-closed">
          <button type="button" className="ibtn" onClick={() => setSide(true)} aria-label="리소스 펼치기" title="리소스 펼치기">
            <Ico d="M4 3 L9 8 L4 13 M8 3 L13 8 L8 13" size={16} />
          </button>
          <span className="vtext">리소스</span>
        </div>
      )}

      <section className="pl-main" ref={mainRef}>
        <div className="pl-toolbar">
          <button type="button" className="tbtn" onClick={debug} disabled={running} style={{ color: running ? '#A19F9D' : undefined }}>
            <Ico d="M4 2.5 L13 8 L4 13.5 Z" size={13} color={BLUE} width={1.6} />
            {running ? '디버그 중…' : bp >= 0 ? `디버그 (${ACTIVITIES[bp].name}까지)` : '디버그'}
          </button>
          {running && (
            <button type="button" className="tbtn" onClick={run.cancel}>
              <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true">
                <rect x="3" y="3" width="10" height="10" fill="none" stroke="#A4262C" strokeWidth="1.6" />
              </svg>
              취소
            </button>
          )}
          <span className="tsep" />
          <button type="button" className="tbtn" onClick={() => setBp((b) => (b >= 0 ? -1 : sel))}>
            <span className="bpdot" style={{ background: bp >= 0 ? '#E81123' : '#fff' }} />
            {bp >= 0 ? '중단점 해제' : '중단점'}
          </button>
        </div>

        <div className="pl-canvas" ref={canvasRef}>
          <div className="pl-canvas-in">
            <h1 className="pl-title">레코드가 모여, 파이프라인이 되다</h1>
            <p className="pl-sub">
              대학 <b style={{ color: LAYER_COLOR.BRONZE }}>Bronze</b> → 회사 <b style={{ color: LAYER_COLOR.SILVER }}>Silver</b> → MS 데이터 스쿨 <b style={{ color: LAYER_COLOR.GOLD }}>Gold</b> → 지금의 나 <b style={{ color: LAYER_COLOR.SERVE }}>Serve</b>
            </p>

            <div className="pl-flow">
              {ACTIVITIES.map((a, i) => {
                const ph = run.st.ph[i]
                const isSel = i === sel && !running
                const isRun = ph === 'running'
                const on = isSel || isRun
                const dim = filter >= 0 && filter !== i
                const st = actStatus(i)
                const items = byAct[i]
                const over = items.length > maxVisible
                const shown = over ? items.slice(0, maxVisible - 1) : items
                const litN = ph === 'ok' ? 999 : ph === 'running' ? run.st.lit[i] : 0
                const lastLit = Math.min(litN, shown.length)
                return (
                  <Fragment key={a.id}>
                    {i > 0 && (
                      <Arrow
                        flowing={run.st.flow === i - 1}
                        on={run.st.ph[i - 1] === 'ok' && run.st.ph[i] !== 'idle'}
                      />
                    )}
                    <div className="pl-col" style={{ opacity: dim ? 0.35 : ph === 'idle' ? 0.6 : 1 }}>
                      <div className={`act${on ? ' act-on' : ''}${isRun ? ' pulse' : ''}`}>
                        <div className="act-h">
                          <span className="layer">{a.layer}</span>
                          <span className="act-ico">
                            {ph === 'ok' && <Check />}
                            {isRun && <Spinner />}
                            {ph === 'queued' && (
                              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                                <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                                <path d="M8 4.5 V8 L10.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                              </svg>
                            )}
                          </span>
                        </div>
                        <button type="button" className="act-b" onClick={() => pick(i, 0)} aria-label={`${a.name} 활동 선택`}>
                          <Ico d={a.icon} size={30} box={24} color={BLUE} width={1.6} />
                          <span className="act-t">
                            <b>{a.name}</b>
                            <small style={{ color: st.c }}>{st.t}</small>
                          </span>
                        </button>
                        <button
                          type="button"
                          className="bp"
                          style={{ opacity: isSel || bp === i ? 1 : 0.0001 }}
                          title="여기까지 디버그 (Debug Until)"
                          aria-label={`${a.name}까지 디버그 중단점 ${bp === i ? '해제' : '설정'}`}
                          onClick={() => setBp((b) => (b === i ? -1 : i))}
                        >
                          <span style={{ background: bp === i ? '#E81123' : '#fff' }} />
                        </button>
                      </div>

                      <div className="recs">
                        <i className="feed" style={{ background: litN > 0 ? '#9BC5EB' : '#E1DFDD', height: (shown.length + (over ? 1 : 0)) * ROW + 2 }} />
                        {shown.map((rec, j) => {
                          const lit = j < lastLit
                          const isP = rec.kind === 'project'
                          const open = i === sel && j === rr && !running
                          return (
                            <button key={rec.key} type="button" className={`rec${open ? ' on' : ''}${rec.draft ? ' draft' : ''}`} onClick={() => pick(i, j)} aria-label={`${rec.title} 문서 열기`} title={rec.title}>
                              <span
                                className={`rd${isRun && lit ? ' litin' : ''}`}
                                style={{ background: lit ? (isP ? BLUE : '#fff') : '#fff', borderColor: lit ? (isP ? BLUE : OR) : GREY }}
                              />
                              <span className="rt ell" style={{ color: dim ? GREY : lit ? (open ? BLUE : '#323130') : '#A19F9D', fontWeight: open ? 600 : 400 }}>
                                {rec.title}
                              </span>
                            </button>
                          )
                        })}
                        {over && (
                          <button type="button" className="rec more" onClick={() => pick(i, 0)} aria-label={`${a.name} 전체 레코드 보기`}>
                            <span className="rd" style={{ borderColor: GREY }} />
                            <span className="rt ell">+{items.length - maxVisible + 1}개 더</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </Fragment>
                )
              })}
            </div>
          </div>
          {paneH < 420 && (
            <div className="legend" aria-hidden="true">
              <span>
                <i className="dot dot-p" />
                프로젝트
              </span>
              <span>
                <i className="dot dot-s" />
                공부
              </span>
            </div>
          )}
        </div>

        <div className="pane" style={{ height: paneH }}>
          <div
            className="grip"
            role="separator"
            aria-orientation="horizontal"
            aria-label="출력 창 높이 조절 (끌기)"
            title="끌어서 높이 조절, 두 번 클릭하면 최대화/기본"
            onPointerDown={dragPaneUp}
            onDoubleClick={() => setPane(mode === 'max' ? paneMid : paneMax)}
          >
            <span />
          </div>
          <div className="pane-tabs">
            <div className="tabs">
              <button type="button" className={tab === 'rec' ? 'on' : ''} onClick={() => (setTab('rec'), openPane())}>
                문서
              </button>
              <button type="button" className={tab === 'out' ? 'on' : ''} onClick={() => (setTab('out'), openPane())}>
                실행 기록
              </button>
            </div>
            <button type="button" className="btn-s" onClick={toggleBig} title={big ? '원래 크기로 되돌리기' : '문서를 크게 보기'}>
              {big ? '원래 크기' : '크게 보기'}
            </button>
          </div>

          {mode !== 'min' && (
            <div className="pane-body">
              {tab === 'rec' ? (
                <div className="prec">
                  <section className="prec-list" style={{ ['--w' as string]: `${recW}px` }}>
                    <div className="prec-h">
                      <b>{act.name}</b>
                      <small>{(() => { const p = activityPeriod(act.id); return p ? fmtPeriod(p) : '기간 입력 전' })()}</small>
                    </div>
                    <div className="mini">
                      <div className="mini-r mini-th">
                        <span>이름</span>
                        <span>유형</span>
                      </div>
                      <div className="mini-body">
                        {list.map((rec, j) => (
                          <button key={rec.key} type="button" className={`mini-r${j === rr ? ' on' : ''}${rec.draft ? ' draft' : ''}`} onClick={() => setR(j)}>
                            <span className="ell link">{rec.title}</span>
                            <span style={{ color: rec.kind === 'project' ? BLUE : '#8E562E' }}>{rec.kind === 'project' ? '프로젝트' : '공부'}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  <div className="vsplit" role="separator" aria-orientation="vertical" aria-label="목록, 문서 너비 조절 (끌기)" title="끌어서 너비 조절, 두 번 클릭하면 기본 너비" onPointerDown={dragSplit} onDoubleClick={() => setRecW(320)}>
                    <span />
                  </div>

                  <section className="prec-view">
                    <div className="view-bar">
                      <span>문서 미리보기</span>
                      <span className="view-btns">
                        {doc && (
                          <Link to={`/doc/${doc.id}${cur.anchor ? `?s=${cur.anchor}` : ''}`}>전체 문서 열기 ↗</Link>
                        )}
                      </span>
                    </div>

                    <div className="banner">
                      <b>{cur.title}</b>
                      <span>{parentDoc ? `상위 문서: ${parentDoc.title}` : (doc?.summary ?? cur.summary ?? (cur.draft ? '아직 내용이 없는 칸' : ''))}</span>
                    </div>

                    {doc ? (
                      <>
                        <dl className="facts">
                          <div>
                            <dt>시기</dt>
                            <dd>{act.name}</dd>
                          </div>
                          <div>
                            <dt>분류</dt>
                            <dd>{doc.category || '-'}</dd>
                          </div>
                          <div>
                            <dt>학습 기간</dt>
                            <dd>{doc.period ? fmtPeriod(doc.period) : '입력 전'}</dd>
                          </div>
                          <div>
                            <dt>실습</dt>
                            <dd>{doc.projects.length}개</dd>
                          </div>
                          <div>
                            <dt>그림</dt>
                            <dd>{doc.figures}개</dd>
                          </div>
                        </dl>
                        <DocFrame
                          docId={doc.id}
                          anchor={cur.anchor}
                          title={doc.title}
                          onNavigate={(id) => {
                            const w = where.get(id)
                            if (w) pick(w[0], w[1])
                            else nav(`/doc/${id}`)
                          }}
                        />
                      </>
                    ) : (
                      <div className="empty">
                        {cur.draft ? (
                          <>
                            <b>작성 전</b>
                            <p>이 칸에 해당하는 문서가 아직 없습니다. 데이터 저장소에 문서를 추가하면 이 자리에 연결됩니다.</p>
                          </>
                        ) : (
                          <>
                            <b>문서 준비 중</b>
                            <p>{cur.summary}</p>
                            <div className="tags">
                              {(cur.tech ?? []).map((t) => (
                                <span key={t} className="tag">
                                  {t}
                                </span>
                              ))}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              ) : (
                <div className="out">
                  <div className="out-head">
                    <b>{run.st.note}</b>
                    <Link to="/monitor">전체 기록</Link>
                  </div>
                  <div className="out-scroll">
                    <div className="out-table">
                      <div className="out-r out-th">
                        <span>이름</span>
                        <span>시기</span>
                        <span>상태</span>
                        <span>레코드</span>
                        <span>기술</span>
                      </div>
                      {run.st.log.map((l) => {
                        const a = ACTIVITIES[l.i]
                        const n = byAct[l.i].length
                        const per = activityPeriod(a.id)
                        return (
                          <button key={l.i} type="button" className="out-r" onClick={() => pick(l.i, 0)}>
                            <span className="link">{a.name}</span>
                            <span className="muted">{per ? fmtPeriod(per) : '입력 전'}</span>
                            <span className="st">
                              {l.st === 'ok' ? (
                                <>
                                  <Check size={14} border="transparent" />
                                  성공
                                </>
                              ) : (
                                <>
                                  <Spinner size={14} track="#C7E0F4" head={BLUE} />
                                  진행 중
                                </>
                              )}
                            </span>
                            <span className="mono">{l.st === 'ok' ? n : `${Math.min(run.st.lit[l.i], n)}/${n}`}</span>
                            <span className="muted sm">{a.runtime ?? '입력 전'}</span>
                          </button>
                        )
                      })}
                      {run.st.log.length === 0 && <div className="out-empty">실행을 준비하는 중입니다…</div>}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {toast && (
        <div className="toast" role="status">
          <Check size={18} />
          <span className="toast-t">
            <b>{toast.title}</b>
            <small>{toast.text}</small>
          </span>
          <button type="button" onClick={run.closeToast} aria-label="알림 닫기">
            ✕
          </button>
        </div>
      )}
    </div>
  )
}

function Arrow({ flowing, on }: { flowing: boolean; on: boolean }) {
  const c = flowing || on ? OK : GREY
  return (
    <div className="arrow" aria-hidden="true">
      <svg width="48" height="12" viewBox="0 0 48 12">
        <line x1="0" y1="6" x2="40" y2="6" stroke={c} strokeWidth="2" strokeDasharray={flowing ? '6 4' : on ? undefined : '4 4'} className={flowing ? 'march' : ''} />
        <path d="M39 1 L47 6 L39 11 Z" fill={c} />
      </svg>
      {flowing && [0, 0.23, 0.46].map((d) => <span key={d} className="pkt" style={{ animationDelay: `${d}s` }} />)}
    </div>
  )
}
