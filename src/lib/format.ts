/** 2026-08-21 ~ 2026-08-31 -> 2026.08.21 ~ 2026.08.31 */
export function fmtPeriod(p: string): string {
  return p
    .replace(/(\d{4})-(\d{2})-(\d{2})/g, '$1.$2.$3')
    .replace(/(\d{4})-(\d{2})(?!\d)/g, '$1.$2')
}

/** 기간 문자열 안의 날짜(YYYY-MM-DD 또는 YYYY-MM) 목록 */
export function dates(p: string): string[] {
  return p.match(/\d{4}-\d{2}(?:-\d{2})?/g) ?? []
}

export const firstDate = (p: string): string => dates(p).sort()[0] ?? '9999'
export const lastDate = (p: string): string => dates(p).sort().slice(-1)[0] ?? ''
export const sectionAnchor = (section: string): string => 's' + section.replace(/\./g, '-')
