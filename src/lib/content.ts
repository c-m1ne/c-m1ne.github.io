import raw from '../data/records.generated.json'
import { ACTIVITIES, ACTIVITY_OVERRIDE, DEFAULT_ACTIVITY } from '../data/activities'
import { PLACEHOLDER_RECS } from '../data/profile'
import type { ActivityId, DocRecord, GeneratedFile, Rec } from '../types'
import { firstDate, lastDate, sectionAnchor, fmtPeriod, dates } from './format'

const file = raw as GeneratedFile
const ids = new Set<string>(ACTIVITIES.map((a) => a.id))

export const docs: DocRecord[] = file.records
  .map((r) => ({
    ...r,
    activityId: (ids.has(r.activity) ? r.activity : (ACTIVITY_OVERRIDE[r.id] ?? DEFAULT_ACTIVITY)) as ActivityId,
  }))
  .sort((a, b) => firstDate(a.period).localeCompare(firstDate(b.period)) || a.title.localeCompare(b.title, 'ko'))

export const docById = (id?: string) => docs.find((d) => d.id === id)

function buildRecs(): Rec[] {
  const out: Rec[] = []
  for (const a of ACTIVITIES) {
    out.push(...PLACEHOLDER_RECS.filter((r) => r.activity === a.id))
    for (const d of docs.filter((x) => x.activityId === a.id)) {
      out.push({ key: d.id, title: d.title, kind: 'study', activity: a.id, docId: d.id, summary: d.summary, tech: d.tech })
      for (const p of d.projects) {
        if (!p.slug) continue // 이름만 있는 실습은 문서 정보 상자의 목록으로만 보여준다
        out.push({
          key: `${d.id}/${p.slug}`,
          title: p.title,
          kind: 'project',
          activity: a.id,
          docId: d.id,
          anchor: p.section ? sectionAnchor(p.section) : undefined,
          parentId: d.id,
          summary: d.summary,
          tech: d.tech,
        })
      }
    }
  }
  return out
}

export const recs: Rec[] = buildRecs()
export const recsOf = (a: ActivityId) => recs.filter((r) => r.activity === a)
export const recByKey = (key?: string | null) => recs.find((r) => r.key === key)

/** 시기별 표시용 기간: 문서에 날짜가 있으면 그 범위, 없으면 입력 전 */
export function activityPeriod(a: ActivityId): string | null {
  const base = ACTIVITIES.find((x) => x.id === a)!
  if (base.period) return base.period
  const all = docs.filter((d) => d.activityId === a).flatMap((d) => dates(d.period)).sort()
  if (!all.length) return null
  return `${fmtPeriod(all[0])} ~ ${fmtPeriod(all[all.length - 1])}`
}

export const totalFigures = docs.reduce((s, d) => s + d.figures, 0)
export const totalPractices = docs.reduce((s, d) => s + d.projects.length, 0)
export const lastUpdated = docs.reduce((m, d) => (d.updated > m ? d.updated : m), '')
export { lastDate }

/** 헤더 검색: 제목, 한 줄 소개, 기술에서 찾는다 */
export function search(q: string, limit = 8): Rec[] {
  const s = q.trim().toLowerCase()
  if (!s) return []
  return recs
    .filter((r) => !r.draft)
    .filter((r) => `${r.title} ${r.summary ?? ''} ${(r.tech ?? []).join(' ')}`.toLowerCase().includes(s))
    .slice(0, limit)
}

export const docUrl = (docId: string, anchor?: string) =>
  `${import.meta.env.BASE_URL}docs/${docId}/index.html${anchor ? '#' + anchor : ''}`
