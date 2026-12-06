import { useRef } from 'react'
import { docUrl } from '../lib/content'

interface Props {
  docId: string
  anchor?: string
  title: string
  /** 문서 안 링크로 다른 문서로 넘어갔을 때 */
  onNavigate?: (docId: string, anchor?: string) => void
}

/** 데이터 저장소의 index.html을 그대로 보여준다. 문서 안의 ../다른-문서/index.html 링크도 그대로 동작한다 */
export function DocFrame({ docId, anchor, title, onNavigate }: Props) {
  const ref = useRef<HTMLIFrameElement>(null)

  const handleLoad = () => {
    try {
      const loc = ref.current?.contentWindow?.location
      const m = loc?.pathname.match(/docs\/([^/]+)\/index\.html$/)
      if (m && m[1] !== docId) onNavigate?.(m[1], loc?.hash ? loc.hash.slice(1) : undefined)
    } catch {
      /* 같은 출처가 아니면 읽을 수 없다 */
    }
  }

  return (
    <iframe
      ref={ref}
      key={`${docId}#${anchor ?? ''}`}
      className="docframe"
      title={title}
      src={docUrl(docId, anchor)}
      onLoad={handleLoad}
      loading="lazy"
    />
  )
}
