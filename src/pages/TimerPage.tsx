import { useEffect, useState } from 'react'
import TimerToolbar from '../components/TimerToolbar'
import { formatDuration, useCountdown, useStopwatch } from '../hooks/useTimer'

interface Props { onHome: () => void }

type Mode = 'stopwatch' | 'countdown'

const btn = {
  primary: 'px-5 py-2.5 rounded-xl text-sm font-semibold bg-teal-500 text-white hover:bg-teal-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed',
  ghost:   'px-4 py-2.5 rounded-xl text-sm font-semibold bg-white/10 text-white/80 hover:bg-white/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed',
}

/** Ignore global shortcuts while the user is typing in a field. */
function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
}

/* ── Stopwatch ───────────────────────────────────────────── */

function Stopwatch() {
  const { status, elapsed, laps, splits, start, pause, reset, lap } = useStopwatch()

  // Keyboard: Space = start/pause, L = lap, R = reset
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (status === 'running') pause()
        else start()
      } else if (e.key === 'l' || e.key === 'L') {
        lap()
      } else if (e.key === 'r' || e.key === 'R') {
        reset()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status, start, pause, lap, reset])

  const fastest = splits.length > 1 ? Math.min(...splits) : null
  const slowest = splits.length > 1 ? Math.max(...splits) : null

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 text-center">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
          Elapsed
        </p>
        <div className="font-mono text-5xl sm:text-6xl font-bold tracking-tight text-slate-800 dark:text-slate-100 tabular-nums">
          {formatDuration(elapsed, true)}
        </div>
        <p className="text-xs text-slate-400 mt-2">
          {status === 'running' ? 'Running' : status === 'paused' ? 'Paused' : 'Ready'}
          {' · '}Space start/pause · L lap · R reset
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
          {status !== 'running' ? (
            <button onClick={start} className={btn.primary}>
              {status === 'paused' ? 'Resume' : 'Start'}
            </button>
          ) : (
            <button onClick={pause} className={btn.primary}>Pause</button>
          )}
          <button onClick={lap} disabled={status !== 'running'} className={btn.ghost}>Lap</button>
          <button onClick={reset} disabled={status === 'idle' && laps.length === 0} className={btn.ghost}>Reset</button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Laps ({laps.length})
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-mono">
              <thead>
                <tr className="text-left text-xs text-slate-400 border-b border-slate-100 dark:border-slate-700">
                  <th className="py-2 pr-3 font-semibold">#</th>
                  <th className="py-2 pr-3 font-semibold">Split</th>
                  <th className="py-2 font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {[...laps.keys()].reverse().map(i => {
                  const s = splits[i]
                  const cls =
                    s === fastest ? 'text-emerald-500 dark:text-emerald-400'
                    : s === slowest ? 'text-rose-500 dark:text-rose-400'
                    : 'text-slate-700 dark:text-slate-200'
                  return (
                    <tr key={i} className="border-b border-slate-100 dark:border-slate-700 last:border-0">
                      <td className="py-2 pr-3 text-slate-400">{i + 1}</td>
                      <td className={`py-2 pr-3 ${cls}`}>{formatDuration(s, true)}</td>
                      <td className="py-2 text-slate-600 dark:text-slate-300">{formatDuration(laps[i], true)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {fastest !== null && (
            <p className="text-[11px] text-slate-400 mt-3">
              <span className="text-emerald-500">Fastest</span> and <span className="text-rose-500">slowest</span> splits highlighted.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

/* ── Countdown timer ─────────────────────────────────────── */

const PRESETS: { label: string; ms: number }[] = [
  { label: '1 min',   ms: 60_000 },
  { label: '5 min',   ms: 5 * 60_000 },
  { label: '15 min',  ms: 15 * 60_000 },
  { label: '25 min',  ms: 25 * 60_000 },   // Pomodoro
  { label: '1 hour',  ms: 60 * 60_000 },
]

const RING_R = 54
const RING_C = 2 * Math.PI * RING_R

function Countdown() {
  const { duration, remaining, status, configure, start, pause, reset } = useCountdown()
  const [h, setH] = useState('0')
  const [m, setM] = useState('5')
  const [s, setS] = useState('0')

  const applyFields = (nh: string, nm: string, ns: string) => {
    const total = (Number(nh) || 0) * 3_600_000 + (Number(nm) || 0) * 60_000 + (Number(ns) || 0) * 1000
    configure(total)
  }

  const setField = (field: 'h' | 'm' | 's', value: string) => {
    const clean = value.replace(/[^0-9]/g, '').slice(0, 3)
    const nh = field === 'h' ? clean : h
    const nm = field === 'm' ? clean : m
    const ns = field === 's' ? clean : s
    if (field === 'h') setH(clean)
    if (field === 'm') setM(clean)
    if (field === 's') setS(clean)
    applyFields(nh, nm, ns)
  }

  const usePreset = (ms: number) => {
    const total = Math.floor(ms / 1000)
    setH(String(Math.floor(total / 3600)))
    setM(String(Math.floor((total % 3600) / 60)))
    setS(String(total % 60))
    configure(ms)
  }

  const editable = status === 'idle'
  const progress = duration > 0 ? remaining / duration : 0
  const done = status === 'done'

  // Keyboard: Space = start/pause, R = reset
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (status === 'running') pause()
        else start()
      } else if (e.key === 'r' || e.key === 'R') {
        reset()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status, start, pause, reset])

  const fieldClass =
    'w-16 text-center text-2xl font-mono font-bold px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/40 disabled:opacity-60'

  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Progress ring */}
          <div className="relative w-48 h-48 shrink-0">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r={RING_R} fill="none" strokeWidth="8" className="stroke-slate-200 dark:stroke-slate-700" />
              <circle
                cx="60" cy="60" r={RING_R} fill="none" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={RING_C * (1 - progress)}
                className={`transition-[stroke-dashoffset] duration-150 ${done ? 'stroke-rose-500' : 'stroke-teal-500'}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-mono text-2xl font-bold tabular-nums ${done ? 'text-rose-500' : 'text-slate-800 dark:text-slate-100'}`}>
                {formatDuration(remaining)}
              </span>
              <span className="text-[11px] text-slate-400 mt-1">
                {done ? "Time's up!" : status === 'running' ? 'Running' : status === 'paused' ? 'Paused' : duration > 0 ? 'Ready' : 'Set a duration'}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex-1 w-full space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Duration</p>
              <div className="flex items-center gap-2 justify-center md:justify-start">
                <input aria-label="Hours" disabled={!editable} value={h} onChange={e => setField('h', e.target.value)} inputMode="numeric" className={fieldClass} />
                <span className="text-slate-400 font-bold">:</span>
                <input aria-label="Minutes" disabled={!editable} value={m} onChange={e => setField('m', e.target.value)} inputMode="numeric" className={fieldClass} />
                <span className="text-slate-400 font-bold">:</span>
                <input aria-label="Seconds" disabled={!editable} value={s} onChange={e => setField('s', e.target.value)} inputMode="numeric" className={fieldClass} />
              </div>
              <p className="text-[10px] text-slate-400 mt-2 text-center md:text-left">hours : minutes : seconds</p>
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Presets</p>
              <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                {PRESETS.map(p => (
                  <button
                    key={p.label}
                    disabled={!editable}
                    onClick={() => usePreset(p.ms)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 hover:bg-teal-500/15 hover:text-teal-600 dark:hover:text-teal-300 transition-colors disabled:opacity-40"
                  >
                    {p.label}{p.label === '25 min' ? ' 🍅' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 justify-center md:justify-start pt-2">
              {status === 'running' ? (
                <button onClick={pause} className={btn.primary}>Pause</button>
              ) : (
                <button onClick={start} disabled={remaining <= 0} className={btn.primary}>
                  {status === 'paused' ? 'Resume' : 'Start'}
                </button>
              )}
              <button onClick={reset} disabled={status === 'idle'} className={btn.ghost}>Reset</button>
            </div>
            <p className="text-[11px] text-slate-400 text-center md:text-left">Space start/pause · R reset</p>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────── */

export default function TimerPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [mode, setMode] = useState<Mode>('stopwatch')

  const tabClass = (active: boolean) =>
    `px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
      active ? 'bg-teal-500 text-white shadow' : 'text-white/60 hover:text-white hover:bg-white/10'
    }`

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div
        className="flex flex-col min-h-screen md:h-screen"
        style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}
      >
        <TimerToolbar
          darkMode={darkMode}
          onHome={onHome}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-3xl mx-auto space-y-5">
            <div className="flex justify-center">
              <div role="tablist" className="inline-flex gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
                <button role="tab" aria-selected={mode === 'stopwatch'} className={tabClass(mode === 'stopwatch')} onClick={() => setMode('stopwatch')}>
                  Stopwatch
                </button>
                <button role="tab" aria-selected={mode === 'countdown'} className={tabClass(mode === 'countdown')} onClick={() => setMode('countdown')}>
                  Countdown Timer
                </button>
              </div>
            </div>

            {mode === 'stopwatch' ? <Stopwatch /> : <Countdown />}
          </div>
        </div>
      </div>
    </div>
  )
}
