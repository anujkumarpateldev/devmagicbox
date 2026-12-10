import { useCallback, useEffect, useState } from 'react'

/* ── Formatting ──────────────────────────────────────────── */

const pad = (n: number, len = 2) => String(n).padStart(len, '0')

/** Formats milliseconds as HH:MM:SS, optionally with centiseconds (.CC). */
export function formatDuration(ms: number, withCentis = false): string {
  const total = Math.max(0, Math.floor(ms))
  const h = Math.floor(total / 3_600_000)
  const m = Math.floor((total % 3_600_000) / 60_000)
  const s = Math.floor((total % 60_000) / 1000)
  const base = `${pad(h)}:${pad(m)}:${pad(s)}`
  if (!withCentis) return base
  return `${base}.${pad(Math.floor((total % 1000) / 10))}`
}

/* ── Stopwatch ───────────────────────────────────────────── */

export type StopwatchStatus = 'idle' | 'running' | 'paused'

export function useStopwatch() {
  const [status, setStatus] = useState<StopwatchStatus>('idle')
  // Time accumulated across all finished running segments
  const [accumulated, setAccumulated] = useState(0)
  // Wall-clock timestamp when the current running segment began
  const [runStart, setRunStart] = useState<number | null>(null)
  // Cumulative elapsed time captured at each lap press
  const [laps, setLaps] = useState<number[]>([])
  // Ticks while running so the display refreshes
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (status !== 'running') return
    const id = setInterval(() => setNow(Date.now()), 50)
    return () => clearInterval(id)
  }, [status])

  const elapsed = accumulated + (runStart !== null ? now - runStart : 0)

  const start = useCallback(() => {
    const t = Date.now()
    setNow(t)
    setRunStart(t)
    setStatus('running')
  }, [])

  const pause = useCallback(() => {
    const t = Date.now()
    setAccumulated(prev => prev + (runStart !== null ? t - runStart : 0))
    setRunStart(null)
    setStatus('paused')
  }, [runStart])

  const reset = useCallback(() => {
    setAccumulated(0)
    setRunStart(null)
    setLaps([])
    setStatus('idle')
  }, [])

  const lap = useCallback(() => {
    if (status !== 'running') return
    setLaps(prev => [...prev, elapsed])
  }, [status, elapsed])

  // Per-lap splits derived from cumulative lap times
  const splits = laps.map((t, i) => t - (i === 0 ? 0 : laps[i - 1]))

  return { status, elapsed, laps, splits, start, pause, reset, lap }
}

/* ── Countdown timer ─────────────────────────────────────── */

export type CountdownStatus = 'idle' | 'running' | 'paused' | 'done'

export function useCountdown() {
  const [duration, setDuration] = useState(0)     // total length in ms
  const [remaining, setRemaining] = useState(0)   // ms left (frozen when paused)
  const [status, setStatus] = useState<CountdownStatus>('idle')
  const [endAt, setEndAt] = useState<number | null>(null)

  useEffect(() => {
    if (status !== 'running') return
    const id = setInterval(() => {
      if (endAt === null) return
      const left = Math.max(0, endAt - Date.now())
      setRemaining(left)
      if (left === 0) setStatus('done')
    }, 100)
    return () => clearInterval(id)
  }, [status, endAt])

  useEffect(() => {
    if (status === 'done') playAlarm()
  }, [status])

  const configure = useCallback((ms: number) => {
    const safe = Math.max(0, Math.floor(ms))
    setDuration(safe)
    setRemaining(safe)
    setEndAt(null)
    setStatus('idle')
  }, [])

  const start = useCallback(() => {
    if (remaining <= 0) return
    setEndAt(Date.now() + remaining)
    setStatus('running')
  }, [remaining])

  const pause = useCallback(() => {
    if (endAt === null) return
    setRemaining(Math.max(0, endAt - Date.now()))
    setEndAt(null)
    setStatus('paused')
  }, [endAt])

  const reset = useCallback(() => {
    setRemaining(duration)
    setEndAt(null)
    setStatus('idle')
  }, [duration])

  return { duration, remaining, status, configure, start, pause, reset }
}

/* ── Alarm ───────────────────────────────────────────────── */

function playAlarm() {
  try {
    const Ctor = window.AudioContext
      ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    const ctx = new Ctor()
    for (let i = 0; i < 3; i++) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = ctx.currentTime + i * 0.4
      osc.frequency.value = 880
      osc.connect(gain)
      gain.connect(ctx.destination)
      gain.gain.setValueAtTime(0.2, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3)
      osc.start(t)
      osc.stop(t + 0.3)
    }
    setTimeout(() => ctx.close(), 1800)
  } catch {
    // Audio unavailable — the visual "Time's up" state still shows
  }
}
