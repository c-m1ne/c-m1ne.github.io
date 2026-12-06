import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { Ico, P } from '../components/Icons'
import { ACTIVITIES } from '../data/activities'
import { PROFILE } from '../data/profile'
import { docs } from '../lib/content'

type Tile = { title: string; desc: string; to?: string; contact?: boolean; bg: string; d: string }
const TILES: Tile[] = [
  { title: '파이프라인', desc: '시기별 학습 기록', to: '/pipeline', bg: '#0078D4', d: P.play },
  { title: '포트폴리오', desc: '프로젝트 발표 자료', to: '/pipeline?rec=portfolio-solar', bg: '#005A9E', d: P.chart },
  { title: '이력서', desc: '준비 중', bg: '#107C10', d: P.download },
  { title: '연락처', desc: 'GitHub, 이메일, 전화', contact: true, bg: '#8F6F00', d: P.mail },
]

export function Home() {
  const contactRef = useRef<HTMLElement>(null)
  const goContact = () => contactRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const recent = [...docs].sort((a, b) => b.updated.localeCompare(a.updated) || b.added.localeCompare(a.added)).slice(0, 5)

  return (
    <div className="page home">
      <section className="hero">
        <figure className="photo">
          <img src={`${import.meta.env.BASE_URL}profile.jpg`} alt={`${PROFILE.name} 증명사진`} />
        </figure>
        <div className="hero-t">
          <h1>
            <span className="nw">안녕하세요,</span> <span className="nw">주니어 개발자</span> <span className="nw">{PROFILE.name}입니다.</span>
          </h1>
          <p>{PROFILE.intro}</p>
          <div className="chips">
            {PROFILE.chips.map((c) => (
              <span key={c} className="chip">
                {c}
              </span>
            ))}
            <span className="chip chip-g">Microsoft DP-900 취득</span>
            {PROFILE.status && <span className="chip chip-g">{PROFILE.status}</span>}
          </div>
        </div>
        <aside className="hero-contact" ref={contactRef} aria-label="연락처">
          <h2>연락처</h2>
          <a href={PROFILE.github} target="_blank" rel="noreferrer" className="cbtn">
            <span>GitHub</span>
            <b>github.com/c-m1ne</b>
          </a>
          {PROFILE.emails.map((m) => (
            <a key={m} href={`mailto:${m}`} className="cbtn">
              <span>이메일</span>
              <b>{m}</b>
            </a>
          ))}
          <a href={`tel:${PROFILE.phone.replace(/-/g, '')}`} className="cbtn">
            <span>전화</span>
            <b>{PROFILE.phone}</b>
          </a>
        </aside>
      </section>

      <div className="wrap">
        <h2 className="h-sec">빠른 작업</h2>
        <div className="tiles">
          {TILES.map((t) => {
            const body = (
              <>
                <span className="tile-ico" style={{ background: t.bg }}>
                  <Ico d={t.d} size={20} box={24} color="#FFFFFF" width={1.8} />
                </span>
                <span className="tile-t">{t.title}</span>
                <span className="tile-d">{t.desc}</span>
              </>
            )
            if (t.to) {
              return (
                <Link key={t.title} to={t.to} className="tile">
                  {body}
                </Link>
              )
            }
            if (t.contact) {
              return (
                <button key={t.title} type="button" className="tile tile-btn" onClick={goContact}>
                  {body}
                </button>
              )
            }
            return (
              <div key={t.title} className="tile tile-off" aria-disabled="true">
                {body}
              </div>
            )
          })}
        </div>

        <div className="sec-head">
          <h2 className="h-sec">최근 리소스</h2>
          <Link to="/pipeline">모두 보기</Link>
        </div>
        <div className="table t-recent">
          <div className="tr th">
            <span>이름</span>
            <span>유형</span>
            <span>활동</span>
            <span>수정한 날짜</span>
          </div>
          {recent.map((d) => (
            <Link key={d.id} to={`/pipeline?rec=${d.id}`} className="tr">
              <span className="cell-name">
                <span className="dot dot-s" />
                {d.title}
              </span>
              <span className="muted">학습</span>
              <span className="muted">{ACTIVITIES.find((a) => a.id === d.activityId)?.name}</span>
              <span className="muted">{d.updated}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
