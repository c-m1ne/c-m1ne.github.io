import type { Rec } from '../types'

export const PROFILE = {
  name: '최민',
  intro: '소프트웨어 QA로 현업을 경험했고, Microsoft Data School에서 Azure와 데이터 엔지니어링을 공부했습니다.',
  roles: '개발자, 데이터 엔지니어, 클라우드 엔지니어',
  chips: ['C# / .NET', 'Azure', 'Databricks', 'Microsoft Fabric', 'Dataverse'],
  mainTech: 'C#, Azure',
  github: 'https://github.com/c-m1ne',
  emails: ['proc0122@naver.com', 'choimin0122@gmail.com'],
  phone: '010-5410-7361',
  /** null이면 프로필 표에서 그 줄을 숨긴다 */
  region: null as string | null,
  status: null as string | null,
}

/** 아직 문서가 없는 공부 칸. 지금은 학습 문서만 보여 주므로 비워 둔다 */
export const PLACEHOLDER_RECS: Rec[] = []

