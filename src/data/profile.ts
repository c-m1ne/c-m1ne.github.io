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
/** 프로젝트 이름은 쓴 기술이 드러나게 짓는다 (GitHub 소개와 홈 빠른 작업에도 같이 쓴다) */
export const PROJECTS = [
  {
    no: '2차',
    name: 'Azure Databricks와 Dataverse를 활용한 수요예측 기반 재발주 협업 앱',
    repo: 'https://github.com/c-m1ne/Microsoft-DataSchool-2nd-Project',
  },
  {
    no: '3차',
    name: 'Microsoft Fabric과 Azure를 활용한 데이터 마이그레이션 웹사이트',
    repo: 'https://github.com/c-m1ne/Microsoft-DataSchool-3rd-Project',
  },
]

export const PLACEHOLDER_RECS: Rec[] = [
  {
    key: 'paper-smart-closet',
    title: '라즈베리파이와 아두이노를 활용한 스마트옷장 구현',
    kind: 'study',
    activity: 'act_01',
    summary: '한국컴퓨터정보학회 하계학술대회 논문집 (2023.7), 4쪽, 공동 저자',
    tech: ['Raspberry Pi', 'Arduino', 'IoT'],
    href: 'extra/smart-closet.pdf',
  },
  {
    key: 'portfolio-2nd',
    title: 'Solar Term, 2차 프로젝트',
    kind: 'project',
    activity: 'act_03',
    summary: `${PROJECTS[0].name}, 발표 자료 29장, 시연 영상 5개`,
    tech: ['Azure Databricks', 'Dataverse', '.NET MAUI'],
    href: 'portfolio/index.html',
    repo: PROJECTS[0].repo,
  },
  {
    key: 'portfolio-3rd',
    title: 'MAPS, 3차 프로젝트',
    kind: 'project',
    activity: 'act_03',
    summary: `${PROJECTS[1].name}, 발표 자료 31장, 시연 영상 5개`,
    tech: ['Microsoft Fabric', 'ASP.NET Core', 'React'],
    href: 'portfolio/maps/index.html',
    repo: PROJECTS[1].repo,
  },
]

