import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { search } from '../lib/content'

export function SearchBox() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [cur, setCur] = useState(0)
  const nav = useNavigate()
  const box = useRef<HTMLDivElement>(null)
  const results = search(q)

  useEffect(() => {
    const off = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', off)
    return () => document.removeEventListener('mousedown', off)
  }, [])

  const go = (key: string) => {
    setOpen(false)
    setQ('')
    nav(`/pipeline?rec=${encodeURIComponent(key)}`)
  }

  return (
    <div className="search" ref={box} role="search">
      <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="6.5" cy="6.5" r="4.5" fill="none" stroke="#0078D4" strokeWidth="1.5" />
        <path d="M10 10 L14 14" stroke="#0078D4" strokeWidth="1.5" />
      </svg>
      <input
        value={q}
        placeholder="프로젝트, 공부, 문서 검색"
        aria-label="검색"
        onChange={(e) => {
          setQ(e.target.value)
          setOpen(true)
          setCur(0)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false)
          if (e.key === 'ArrowDown') setCur((c) => Math.min(c + 1, results.length - 1))
          if (e.key === 'ArrowUp') setCur((c) => Math.max(c - 1, 0))
          if (e.key === 'Enter' && results[cur]) go(results[cur].key)
        }}
      />
      {open && q.trim() && (
        <ul className="search-pop" role="listbox">
          {results.length === 0 && <li className="search-none">결과가 없습니다</li>}
          {results.map((r, i) => (
            <li key={r.key} role="option" aria-selected={i === cur}>
              <button type="button" className={i === cur ? 'on' : ''} onMouseEnter={() => setCur(i)} onClick={() => go(r.key)}>
                <span className={`dot ${r.kind === 'project' ? 'dot-p' : 'dot-s'}`} />
                <span className="search-t">{r.title}</span>
                <span className="search-k">{r.kind === 'project' ? '프로젝트' : '공부'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
