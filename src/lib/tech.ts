import type { DocRecord } from '../types'

export interface TechGroup {
  label: string
  test: (tag: string) => boolean
}

const re = (r: RegExp) => (t: string) => r.test(t)

/** 문서마다 다르게 적힌 기술 이름을 몇 개의 묶음으로 센다 */
export const TECH_GROUPS: TechGroup[] = [
  { label: 'Azure', test: re(/^azure|microsoft (fabric|entra)|onelake|blob|event hubs|stream analytics|iot hub|key vault|cosmos|foundry|logic apps|managed instance/i) },
  { label: 'C#', test: re(/^c#$|\.net|asp\.net|ef core|npgsql|sqlclient/i) },
  { label: 'Python', test: re(/python|pandas|numpy|scikit|matplotlib|seaborn|jupyter|gradio|opencv|yolo|selenium|playwright|beautifulsoup|conda/i) },
  { label: 'SQL', test: re(/sql|postgres|pl\/pgsql|dbeaver|kql/i) },
  { label: 'Spark', test: re(/spark/i) },
  { label: 'Delta Lake', test: re(/delta lake/i) },
  { label: 'Power BI', test: re(/power bi|dax|power query/i) },
  { label: 'MLflow', test: re(/mlflow|automl/i) },
  { label: 'Kafka', test: re(/kafka/i) },
  { label: 'Docker', test: re(/docker|kubernetes/i) },
]

export const groupOf = (label: string) => TECH_GROUPS.find((g) => g.label === label)

export function docHasGroup(d: Pick<DocRecord, 'tech'>, label: string): boolean {
  const g = groupOf(label)
  return !!g && d.tech.some(g.test)
}

export function countGroups(docs: DocRecord[]): { label: string; n: number }[] {
  return TECH_GROUPS.map((g) => ({ label: g.label, n: docs.filter((d) => d.tech.some(g.test)).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
}
