import { useState, useRef, useEffect } from 'react'
import CronToolbar from '../components/CronToolbar'
import { useCron } from '../hooks/useCron'

interface Props { onHome: () => void }

const PRESETS = [
  { label: '* * * * *',     desc: 'Every minute' },
  { label: '*/5 * * * *',   desc: 'Every 5 min' },
  { label: '*/15 * * * *',  desc: 'Every 15 min' },
  { label: '0 * * * *',     desc: 'Every hour' },
  { label: '0 0 * * *',     desc: 'Daily midnight' },
  { label: '0 9 * * 1-5',   desc: 'Weekdays 9 AM' },
  { label: '0 0 1 * *',     desc: '1st of month' },
  { label: '0 0 * * 0',     desc: 'Every Sunday' },
]

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_LABELS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatOccurrence(d: Date): string {
  const day = DAY_LABELS[d.getDay()]
  const date = d.getDate()
  const month = MONTH_LABELS[d.getMonth() + 1]
  const year = d.getFullYear()
  const h = d.getHours()
  const m = d.getMinutes()
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${day}, ${month} ${date}, ${year} — ${h12}:${pad(m)} ${period}`
}

export default function CronPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const { expr, setExpr, isValid, description, nextOccurrences, error, fields } = useCron()
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div
        className="flex flex-col min-h-screen md:h-screen"
        style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}
      >
        <CronToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={() => setExpr('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900">
          <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-5">

            {/* Main input */}
            <div>
              <input
                ref={inputRef}
                type="text"
                value={expr}
                onChange={e => setExpr(e.target.value)}
                placeholder="*/15 * * * *"
                spellCheck={false}
                className="w-full font-mono text-2xl sm:text-3xl px-4 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:border-violet-500 dark:focus:border-violet-400 transition-colors placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>

            {/* Preset chips */}
            <div className="flex flex-wrap gap-2">
              {PRESETS.map(p => (
                <button
                  key={p.label}
                  onClick={() => setExpr(p.label)}
                  title={p.desc}
                  className={`px-3 py-1.5 rounded-full text-xs font-mono font-semibold border transition-colors ${
                    expr === p.label
                      ? 'bg-violet-500/20 border-violet-500/40 text-violet-300'
                      : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/70 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:border-violet-500/40 dark:hover:text-violet-300'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Error */}
            {error && expr.trim() !== '' && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-sm">
                <svg width={16} height={16} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
                </svg>
                {error}
              </div>
            )}

            {/* Valid result */}
            {isValid && expr.trim() !== '' && (
              <>
                {/* Description card */}
                <div className="rounded-2xl bg-violet-500/10 border border-violet-500/20 px-6 py-5">
                  <p className="text-[10px] font-semibold text-violet-400/70 uppercase tracking-wider mb-2">Schedule</p>
                  <p className="text-xl sm:text-2xl font-semibold text-violet-200">{description}</p>
                </div>

                {/* Field breakdown */}
                {fields && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-1">
                      Field Breakdown
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {fields.map(f => (
                        <span
                          key={f.name}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300"
                        >
                          <span className="text-slate-400 dark:text-slate-500 font-sans mr-1">{f.name}:</span>
                          {f.value}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Next occurrences */}
                {nextOccurrences.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2 px-1">
                      Next {nextOccurrences.length} Occurrences
                    </p>
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                      {nextOccurrences.map((d, i) => (
                        <div
                          key={i}
                          className={`flex items-center px-4 py-3 text-sm ${
                            i % 2 === 0
                              ? 'bg-white dark:bg-slate-900'
                              : 'bg-slate-50 dark:bg-slate-800'
                          } border-b border-slate-100 dark:border-slate-700 last:border-0`}
                        >
                          <span className="text-[10px] text-slate-300 dark:text-slate-600 font-mono w-5 shrink-0 mr-3 select-none">
                            {i + 1}
                          </span>
                          <span className="font-mono text-slate-700 dark:text-slate-200">
                            {formatOccurrence(d)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {nextOccurrences.length === 0 && (
                  <p className="text-sm text-slate-400 italic">No occurrences found within search range.</p>
                )}
              </>
            )}

            {/* Empty state */}
            {expr.trim() === '' && (
              <div className="text-center py-12 text-slate-400 dark:text-slate-600">
                <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                </svg>
                <p className="text-sm">Enter a cron expression or pick a preset above</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}
