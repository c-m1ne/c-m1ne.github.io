import { Link } from 'react-router-dom'
import { Ico, P } from '../components/Icons'
import { ACTIVITIES } from '../data/activities'
import { PROFILE } from '../data/profile'
import { docs } from '../lib/content'

const TILES = [
  { title: '파이프라인', desc: '시기별 기록', to: '/pipeline', bg: '#0078D4', d: P.play },
  { title: '학습 문서', desc: '기술별로 보기', to: '/monitor', bg: '#005A9E', d: P.chart },
  { title: '이력서', desc: '준비 중', to: null, bg: '#107C10', d: P.download },
  { title: '연락처', desc: 'GitHub, 이메일', to: '/manage', bg: '#8F6F00', d: P.mail },
]

export function Home() {
  const recent = [...docs].sort((a, b) => b.updated.localeCompare(a.updated) || b.added.localeCompare(a.added)).slice(0, 5)

  return (
    <div className="page home">
      <section className="hero">
        <figure className="photo">
          <img src={`${import.meta.env.BASE_URL}profile.jpg`} alt={`${PROFILE.name} 증명사진`} />
        </figure>
        <div className="hero-t">
          <h1>
            <span className="nw">C#으로 만들고,</span> <span className="nw">Azure로 배포하고,</span> <span className="nw">React로 보여줍니다</span>
          </h1>
          <p className="hello">안녕하세요, 개발자 {PROFILE.name}입니다.</p>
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
          <div className="hero-cta">
            <Link to="/pipeline" className="btn-p">
              파이프라인 보기
            </Link>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn-o">
              GitHub
            </a>
            <a href={`mailto:${PROFILE.emails[0]}`} className="btn-o">
              이메일
            </a>
          </div>
        </div>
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
            return t.to ? (
              <Link key={t.title} to={t.to} className="tile">
                {body}
              </Link>
            ) : (
              <div key={t.title} className="tile tile-off" aria-disabled="true">
                {body}
              </div>
            )
          })}
        </div>

        <div className="sec-head">
          <h2 className="h-sec">최근 리소스</h2>
          <Link to="/monitor">모두 보기</Link>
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
              <span className="muted">공부</span>
              <span className="muted">{ACTIVITIES.find((a) => a.id === d.activityId)?.name}</span>
              <span className="muted">{d.updated}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
