import type { Activity, ActivityId, Layer } from '../types'

const ICON = {
  copy: 'M8 4 H18 V16 H8 Z M5 8 V20 H15',
  flow: 'M5 6 A2 2 0 1 0 5 6.01 M5 18 A2 2 0 1 0 5 18.01 M19 12 A2 2 0 1 0 19 12.01 M7 6 C12 6 12 12 17 12 M7 18 C12 18 12 12 17 12',
  nb: 'M3 5 H11 V9 H3 Z M13 5 H21 V9 H13 Z M8 10.5 H16 V14.5 H8 Z M3 16 H11 V20 H3 Z M13 16 H21 V20 H13 Z',
  serve: 'M12 3 A9 9 0 1 0 12.01 3 M3 12 H21 M12 3 C8 7 8 17 12 21 M12 3 C16 7 16 17 12 21',
}

export const ACTIVITIES: Activity[] = [
  { id: 'act_01', type: '데이터 복사', layer: 'BRONZE', name: '대학 시절', period: null, runtime: null, icon: ICON.copy },
  { id: 'act_02', type: '데이터 흐름', layer: 'SILVER', name: '회사', period: '2024.03 ~ 2024.09', runtime: 'C# / .NET', icon: ICON.flow },
  { id: 'act_03', type: 'Notebook', layer: 'GOLD', name: 'MS 데이터 스쿨', period: '2026.06.10 ~ 2026.12.02', runtime: 'Azure, Databricks, Python, SQL', icon: ICON.nb },
  { id: 'act_04', type: '웹 게시', layer: 'SERVE', name: '지금의 나', period: '진행 중', runtime: 'C#, React, TypeScript, .NET', icon: ICON.serve },
]

export const LAYER_COLOR: Record<Layer, string> = {
  BRONZE: '#8E562E',
  SILVER: '#605E5C',
  GOLD: '#8F6F00',
  SERVE: '#107C10',
}

/** README의 activity가 비어 있는 문서의 기본 시기 */
export const DEFAULT_ACTIVITY: ActivityId = 'act_03'
/** 문서별로 시기를 따로 지정 (README 값이 비어 있을 때만 쓴다) */
export const ACTIVITY_OVERRIDE: Record<string, ActivityId> = {
  csharp: 'act_04',
}
