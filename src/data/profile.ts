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
/** 프로젝트 이름은 쓴 기술이 드러나게 짓는다 (홈 빠른 작업과 파이프라인에 같이 쓴다) */
export const PROJECTS = [
  {
    no: '1차',
    id: 'portfolio-1st',
    code: 'ZERO',
    name: 'Azure를 활용한 실시간 데이터 기반 재고 예측 관리 서비스',
    repo: 'https://github.com/c-m1ne/Microsoft-DataSchool-1st-Project',
    slides: 29,
    videos: 1,
    path: 'portfolio/p1/index.html',
    tech: ['Azure AI Search', 'Azure OpenAI', 'FastAPI'],
  },
  {
    no: '2차',
    id: 'portfolio-2nd',
    code: 'Solar Term',
    name: 'Azure Databricks와 Dataverse를 활용한 수요예측 기반 재발주 협업 앱',
    repo: 'https://github.com/c-m1ne/Microsoft-DataSchool-2nd-Project',
    slides: 29,
    videos: 5,
    path: 'portfolio/p2/index.html',
    tech: ['Azure Databricks', 'Dataverse', '.NET MAUI'],
  },
  {
    no: '3차',
    id: 'portfolio-3rd',
    code: 'MAPS',
    name: 'Microsoft Fabric과 Azure를 활용한 데이터 마이그레이션 웹사이트',
    repo: 'https://github.com/c-m1ne/Microsoft-DataSchool-3rd-Project',
    slides: 31,
    videos: 5,
    path: 'portfolio/p3/index.html',
    tech: ['Microsoft Fabric', 'ASP.NET Core', 'React'],
  },
]

const WORK = '와이즈스톤티, 소프트웨어 QA, 2024.03 ~ 2024.09'
export const PLACEHOLDER_RECS: Rec[] = [
  {
    key: 'plan-dm-bridge',
    title: 'DM Bridge Studio 개발 계획',
    kind: 'project',
    activity: 'act_04',
    summary: '로컬 기반 AI 이기종 DB 마이그레이션 IDE 개발 계획, 2026.12.06, 8쪽',
    tech: ['DB 마이그레이션', '로컬 LLM', 'IDE'],
    href: 'extra/dm-bridge-studio.pdf',
    dot: 'DM Bridge Studio',
  },
  {
    key: 'work-genesis',
    title: 'E-Pit 제네시스 충전 시스템 QA',
    kind: 'work',
    activity: 'act_02',
    summary: WORK,
    tech: ['소프트웨어 QA'],
    dot: 'E-Pit 제네시스 QA',
  },
  {
    key: 'work-epit-pass',
    title: 'E-Pit pass QA 전담',
    kind: 'work',
    activity: 'act_02',
    summary: `다른 회원사도 E-Pit 충전 서비스를 이용할 수 있게 하는 E-Pit pass QA 전담, ${WORK}`,
    tech: ['소프트웨어 QA'],
    dot: 'E-Pit pass QA',
  },
  {
    key: 'work-v2x',
    title: 'V2X 충전 시스템 QA',
    kind: 'work',
    activity: 'act_02',
    summary: WORK,
    tech: ['소프트웨어 QA'],
    dot: 'V2X 충전 QA',
  },
  {
    key: 'paper-smart-closet',
    title: '라즈베리파이와 아두이노를 활용한 스마트옷장 구현',
    kind: 'study',
    activity: 'act_01',
    summary: '한국컴퓨터정보학회 하계학술대회 논문집 (2023.7), 4쪽, 공동 저자',
    tech: ['Raspberry Pi', 'Arduino', 'IoT'],
    href: 'extra/smart-closet.pdf',
  },
  ...PROJECTS.map(
    (p): Rec => ({
      key: p.id,
      title: `${p.code}, ${p.no} 프로젝트`,
      kind: 'project',
      activity: 'act_03',
      summary: `${p.name}, 발표 자료 ${p.slides}장, 시연 영상 ${p.videos}개`,
      tech: p.tech,
      href: p.path,
      repo: p.repo || undefined,
      dot: `${p.no} 프로젝트`,
    }),
  ),
]

