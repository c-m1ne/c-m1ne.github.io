import { Link } from 'react-router-dom'

export function NotFound() {
  return (
    <div className="page pad">
      <h1 className="h-page">페이지를 찾을 수 없습니다</h1>
      <p className="muted">주소가 바뀌었거나 아직 없는 문서입니다.</p>
      <Link to="/">홈으로</Link>
    </div>
  )
}
