import { useCallback, useEffect, useRef, useState } from 'react'

export type Phase = 'idle' | 'queued' | 'running' | 'ok'

export interface RunLog {
  i: number
  st: 'run' | 'ok'
  dur: string
}

export interface RunState {
  ph: Phase[]
  lit: number[]
  /** 데이터가 흘러가는 화살표 번호, 없으면 -1 */
  flow: number
  running: boolean
  log: RunLog[]
  note: string
  toast: { title: string; text: string } | null
}

const rest = (n: number): RunState => ({
  ph: Array(n).fill('ok'),
  lit: Array(n).fill(999),
  flow: -1,
  running: false,
  log: Array.from({ length: n }, (_, i) => ({ i, st: 'ok' as const, dur: '00:00:01' })),
  note: '최근 실행',
  toast: null,
})

/** 시기를 차례로 훑으며 레코드가 켜지는 "디버그 실행" 연출 */
export function useRun(n: number) {
  const [st, setSt] = useState<RunState>(() => rest(n))
  const timers = useRef<number[]>([])

  const clear = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }, [])
  useEffect(() => clear, [clear])

  const at = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const patch = (fn: (p: RunState) => Partial<RunState>) => setSt((p) => ({ ...p, ...fn(p) }))
  const setAt = <T,>(arr: T[], i: number, v: T) => arr.map((x, k) => (k === i ? v : x))

  const start = useCallback(
    (stop: number, counts: number[], names: string[], onActive: (i: number) => void) => {
      if (st.running) return
      clear()
      setSt({
        ph: counts.map((_, i) => (i === 0 ? 'queued' : 'idle')),
        lit: counts.map(() => 0),
        flow: -1,
        running: true,
        log: [],
        note: stop < counts.length - 1 ? `${names[stop]}까지 실행` : '전체 실행',
        toast: null,
      })
      let t = 500
      for (let i = 0; i <= stop; i++) {
        const total = counts[i]
        const ticks = Math.max(1, Math.min(total, 8))
        const t0 = t
        at(t, () => {
          patch((p) => ({ ph: setAt(p.ph, i, 'running' as Phase), log: [...p.log, { i, st: 'run', dur: '—' }] }))
          onActive(i)
        })
        for (let j = 1; j <= ticks; j++) {
          const v = Math.ceil((j * total) / ticks)
          at(t + j * 170, () => patch((p) => ({ lit: setAt(p.lit, i, v) })))
        }
        t += ticks * 170 + 350
        const dur = Math.max(1, Math.round((t - t0) / 1000))
        at(t, () =>
          patch((p) => ({
            ph: setAt(p.ph, i, 'ok' as Phase),
            log: p.log.map((x) => (x.i === i ? { i, st: 'ok' as const, dur: `00:00:0${dur}` } : x)),
          })),
        )
        if (i < stop) {
          at(t, () => patch((p) => ({ ph: setAt(p.ph, i + 1, 'queued' as Phase), flow: i })))
          t += 800
          at(t, () => patch(() => ({ flow: -1 })))
        }
        t += 150
      }
      at(t, () =>
        patch(() => ({
          running: false,
          toast: {
            title: '디버그 실행 성공',
            text: stop < counts.length - 1 ? `중단점(${names[stop]})까지 ${stop + 1}개 활동을 실행했습니다.` : `${counts.length}개 활동을 모두 실행했습니다.`,
          },
        })),
      )
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [st.running, clear],
  )

  const cancel = useCallback(() => {
    clear()
    setSt((p) => ({
      ...p,
      running: false,
      flow: -1,
      ph: p.ph.map((x) => (x === 'ok' ? 'ok' : 'idle')) as Phase[],
      log: p.log.filter((x) => x.st === 'ok'),
      toast: { title: '디버그 실행 취소됨', text: '진행 중이던 활동을 중단했습니다.' },
    }))
  }, [clear])

  const closeToast = useCallback(() => setSt((p) => ({ ...p, toast: null })), [])

  return { st, start, cancel, closeToast }
}
