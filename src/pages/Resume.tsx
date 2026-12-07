const base = import.meta.env.BASE_URL

export function Resume() {
  return (
    <div className="page rs">
      <div className="rs-head">
        <h1>이력서</h1>
        <a className="btn-s" href={`${base}resume/resume.pdf`} download="최민_이력서.pdf">
          PDF 내려받기
        </a>
      </div>
      <div className="rs-pages">
        {[1, 2, 3, 4].map((n) => (
          <img key={n} src={`${base}resume/p${n}.jpg`} alt={`이력서 ${n}쪽`} />
        ))}
      </div>
    </div>
  )
}
