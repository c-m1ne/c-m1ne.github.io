interface IcoProps {
  d: string
  size?: number
  color?: string
  width?: number
  box?: number
}

/** 선 아이콘 하나 */
export function Ico({ d, size = 16, color = 'currentColor', width = 1.5, box = 16 }: IcoProps) {
  return (
    <svg width={size} height={size} viewBox={`0 0 ${box} ${box}`} aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

export const P = {
  home: 'M3 11 L12 4 L21 11 M5 10 V20 H19 V10',
  pipeline: 'M4 20 L4 16 L15 5 L19 9 L8 20 Z M13 7 L17 11',
  monitor: 'M12 4 A8 8 0 1 0 20 12 M12 12 L17 7 M12 4 V6',
  manage: 'M4 8 H20 V19 H4 Z M9 8 V5 H15 V8 M4 12 H20',
  play: 'M7 4 L19 12 L7 20 Z',
  chart: 'M3 20 H21 M6 16 V11 M11 16 V6 M16 16 V9',
  download: 'M12 4 V15 M7 10 L12 15 L17 10 M5 20 H19',
  mail: 'M4 6 H20 V18 H4 Z M4 6 L12 13 L20 6',
  // 16x16
  flow: 'M3 4 A1.5 1.5 0 1 0 3 4.01 M3 12 A1.5 1.5 0 1 0 3 12.01 M13 8 A1.5 1.5 0 1 0 13 8.01 M4.5 4 C8 4 8 8 11.5 8 M4.5 12 C8 12 8 8 11.5 8',
  note: 'M3 2 H11 L13 4 V14 H3 Z M5 6 H11 M5 9 H11 M5 12 H9',
  stack: 'M2 3 H14 V10 H2 Z M5 13 H11 M8 10 V13',
  link: 'M7 9 A3 3 0 0 0 11 9 L13 7 A3 3 0 0 0 9 3 L8 4 M9 7 A3 3 0 0 0 5 7 L3 9 A3 3 0 0 0 7 13 L8 12',
  timeline: 'M1 8 H5 M11 8 H15 M5 4 H11 V12 H5 Z',
  bars: 'M2 14 H14 M4 11 V8 M8 11 V4 M12 11 V6',
  lines: 'M3 4 H13 M3 8 H13 M3 12 H9',
  shield: 'M8 1 L14 4 V8 C14 11 11 14 8 15 C5 14 2 11 2 8 V4 Z M5.5 8 L7.5 10 L11 6',
}

export function Check({ size = 15, bg = '#107C10', border = '#FFFFFF' }: { size?: number; bg?: string; border?: string }) {
  return (
    <span className="check" style={{ width: size, height: size, background: bg, borderColor: border }} title="성공">
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2 6.5 L5 9.5 L10 3" fill="none" stroke="#FFFFFF" strokeWidth="2.4" />
      </svg>
    </span>
  )
}

export function Spinner({ size = 15, track = 'rgba(255,255,255,0.4)', head = '#FFFFFF' }: { size?: number; track?: string; head?: string }) {
  return (
    <svg className="spin" width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" fill="none" stroke={track} strokeWidth="2" />
      <path d="M8 2 A6 6 0 0 1 14 8" fill="none" stroke={head} strokeWidth="2" />
    </svg>
  )
}
