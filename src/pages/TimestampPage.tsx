import { useState } from 'react'
import TimestampToolbar from '../components/TimestampToolbar'
import { useTimestamp } from '../hooks/useTimestamp'
import type { DateFormats } from '../hooks/useTimestamp'

interface Props { onHome: () => void }

function useCopy() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text).catch(() => {})
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }
  return { copiedKey, copy }
}

const icon = (d: string) => (
  <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')

function CopyButton({ value, copyKey, copiedKey, onCopy }: {
  value: string
  copyKey: string
  copiedKey: string | null
  onCopy: (v: string, k: string) => void
}) {
  const copied = copiedKey === copyKey
  return (
    <button
      onClick={() => onCopy(value, copyKey)}
      className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
        copied
          ? 'bg-emerald-500/20 text-emerald-300'
          : 'bg-white/10 text-white/60 hover:bg-white/20 hover:text-white'
      }`}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
      <span>{copied ? 'Copied!' : 'Copy'}</span>
    </button>
  )
}

interface FormatRowProps {
  label: string
  value: string
  rowKey: string
  copiedKey: string | null
  onCopy: (v: string, k: string) => void
}

function FormatRow({ label, value, rowKey, copiedKey, onCopy }: FormatRowProps) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 w-20 shrink-0 pt-0.5">{label}</span>
      <span className="flex-1 text-sm font-mono text-slate-700 dark:text-slate-200 break-all">{value}</span>
      <CopyButton value={value} copyKey={rowKey} copiedKey={copiedKey} onCopy={onCopy} />
    </div>
  )
}

function FormatsCard({ formats, prefix, copiedKey, onCopy }: {
  formats: DateFormats
  prefix: string
  copiedKey: string | null
  onCopy: (v: string, k: string) => void
}) {
  return (
    <div>
      <FormatRow label="ISO 8601" value={formats.iso} rowKey={`${prefix}-iso`} copiedKey={copiedKey} onCopy={onCopy} />
      <FormatRow label="UTC" value={formats.utc} rowKey={`${prefix}-utc`} copiedKey={copiedKey} onCopy={onCopy} />
      <FormatRow label="Local" value={formats.local} rowKey={`${prefix}-local`} copiedKey={copiedKey} onCopy={onCopy} />
      <FormatRow label="Relative" value={formats.relative} rowKey={`${prefix}-relative`} copiedKey={copiedKey} onCopy={onCopy} />
    </div>
  )
}

export default function TimestampPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const {
    tsInput, setTsInput,
    dateInput, setDateInput,
    nowMs,
    tsFormats, tsError,
    dateFormats,
    setNow,
  } = useTimestamp()

  const { copiedKey, copy } = useCopy()

  const nowSec = Math.floor(nowMs / 1000)

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div
        className="flex flex-col min-h-screen md:h-screen"
        style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}
      >
        <TimestampToolbar
          darkMode={darkMode}
          onHome={onHome}
          onNow={setNow}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-3xl mx-auto space-y-5">

            {/* Live Clock Card */}
            <div className="bg-indigo-900/25 border border-indigo-500/20 rounded-2xl p-5">
              <p className="text-xs font-semibold text-indigo-300/70 uppercase tracking-wider mb-4">Live Clock</p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex-1">
                  <p className="text-[10px] text-indigo-300/50 uppercase tracking-wider mb-1">Seconds</p>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-3xl font-bold text-white tracking-tight">{nowSec}</span>
                    <CopyButton
                      value={String(nowSec)}
                      copyKey="live-sec"
                      copiedKey={copiedKey}
                      onCopy={copy}
                    />
                  </div>
                </div>
                <div className="w-px h-10 bg-indigo-500/20 hidden sm:block" />
                <div className="flex-1">
                  <p className="text-[10px] text-indigo-300/50 uppercase tracking-wider mb-1">Milliseconds</p>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-3xl font-bold text-white tracking-tight">{nowMs}</span>
                    <CopyButton
                      value={String(nowMs)}
                      copyKey="live-ms"
                      copiedKey={copiedKey}
                      onCopy={copy}
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs text-indigo-300/40 mt-3 font-mono">{new Date(nowMs).toISOString()}</p>
            </div>

            {/* Two-column grid */}
            <div className="grid md:grid-cols-2 gap-5">

              {/* Timestamp → Date */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Timestamp → Date
                </p>
                <input
                  type="text"
                  value={tsInput}
                  onChange={e => setTsInput(e.target.value)}
                  placeholder="e.g. 1700000000 or 1700000000000"
                  className="w-full text-sm font-mono px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:font-sans placeholder:text-slate-400 mb-1"
                />
                <p className="text-[10px] text-slate-400 mb-3">Auto-detects seconds vs milliseconds</p>

                {tsError && tsInput.trim() !== '' && (
                  <p className="text-xs text-rose-500 dark:text-rose-400 mb-2">{tsError}</p>
                )}

                {tsFormats && (
                  <div>
                    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700">
                      <span className="text-xs font-semibold text-slate-400 w-20 shrink-0">Seconds</span>
                      <span className="flex-1 text-sm font-mono text-slate-700 dark:text-slate-200">{tsFormats.sec}</span>
                      <CopyButton value={String(tsFormats.sec)} copyKey="ts-sec" copiedKey={copiedKey} onCopy={copy} />
                    </div>
                    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700">
                      <span className="text-xs font-semibold text-slate-400 w-20 shrink-0">Ms</span>
                      <span className="flex-1 text-sm font-mono text-slate-700 dark:text-slate-200">{tsFormats.ms}</span>
                      <CopyButton value={String(tsFormats.ms)} copyKey="ts-ms" copiedKey={copiedKey} onCopy={copy} />
                    </div>
                    <FormatsCard formats={tsFormats} prefix="ts" copiedKey={copiedKey} onCopy={copy} />
                  </div>
                )}

                {!tsFormats && !tsError && tsInput.trim() === '' && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic">Enter a unix timestamp above</p>
                )}
              </div>

              {/* Date → Timestamp */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Date → Timestamp
                </p>
                <div className="flex gap-2 mb-3">
                  <input
                    type="datetime-local"
                    value={dateInput}
                    onChange={e => setDateInput(e.target.value)}
                    className="flex-1 text-sm font-mono px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                  <button
                    onClick={setNow}
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-700 transition-colors whitespace-nowrap"
                  >
                    Use Now
                  </button>
                </div>

                {dateFormats && (
                  <div>
                    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700">
                      <span className="text-xs font-semibold text-slate-400 w-20 shrink-0">Seconds</span>
                      <span className="flex-1 text-sm font-mono text-slate-700 dark:text-slate-200">{dateFormats.sec}</span>
                      <CopyButton value={String(dateFormats.sec)} copyKey="dt-sec" copiedKey={copiedKey} onCopy={copy} />
                    </div>
                    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700">
                      <span className="text-xs font-semibold text-slate-400 w-20 shrink-0">Ms</span>
                      <span className="flex-1 text-sm font-mono text-slate-700 dark:text-slate-200">{dateFormats.ms}</span>
                      <CopyButton value={String(dateFormats.ms)} copyKey="dt-ms" copiedKey={copiedKey} onCopy={copy} />
                    </div>
                    <FormatsCard formats={dateFormats} prefix="dt" copiedKey={copiedKey} onCopy={copy} />
                  </div>
                )}

                {!dateFormats && (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic">Pick a date and time above</p>
                )}
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
