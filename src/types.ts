export type ActivityId = 'act_01' | 'act_02' | 'act_03' | 'act_04'
export type Layer = 'BRONZE' | 'SILVER' | 'GOLD' | 'SERVE'

export interface Activity {
  id: ActivityId
  type: string
  layer: Layer
  name: string
  /** null이면 아직 입력 전 */
  period: string | null
  runtime: string | null
  icon: string
}

/** README 메타 정보에서 만든 문서 하나 (sync-content.mjs가 생성) */
export interface GeneratedDoc {
  id: string
  title: string
  kind: string
  activity: string
  period: string
  category: string
  tagline: string
  /** 그 기술이 무엇인지 한 줄로 */
  summary: string
  tech: string[]
  projects: { slug?: string; title: string; section?: string }[]
  github: string
  publicOk: boolean
  added: string
  updated: string
  figures: number
  kb: number
}

export interface GeneratedFile {
  generatedFrom: string
  onlyPublic: boolean
  records: GeneratedDoc[]
}

export interface DocRecord extends GeneratedDoc {
  activityId: ActivityId
}

/** 파이프라인의 레코드 한 줄 (문서, 하위 프로젝트, 작성 전 칸, 문서 없는 프로젝트) */
export interface Rec {
  key: string
  title: string
  kind: 'project' | 'study' | 'work'
  activity: ActivityId
  docId?: string
  /** 문서 안 절 id, 예: s8-4 */
  anchor?: string
  parentId?: string
  /** 작성 전 칸 */
  draft?: boolean
  summary?: string
  tech?: string[]
  /** 문서 대신 보여줄 파일 (public 기준 경로) */
  href?: string
  /** 프로젝트 GitHub 주소 */
  repo?: string
  /** 파이프라인 점에 붙는 짧은 이름 */
  dot?: string
}
