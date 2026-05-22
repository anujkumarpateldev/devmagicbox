import { useState } from 'react'
import { useCaseConverter, CASE_VARIANTS } from '../hooks/useCaseConverter'
import CaseConverterToolbar from '../components/CaseConverterToolbar'

interface Props { onHome: () => void }

const ACCENT_COLORS = [
  '#818cf8', '#34d399', '#fbbf24', '#f87171',
  '#c084fc', '#60a5fa', '#fb923c', '#4ade80',
  '#e879f9', '#67e8f9',
]

export default function CaseConverterPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const { input, setInput, results } = useCaseConverter()

  const copy = async (value: string, key: string) => {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <CaseConverterToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={() => setInput('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left panel — input */}
          <div className="w-full md:w-80 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Input Text</span>
              <span className="text-[11px] text-slate-400">{input.length} chars</span>
            </div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder="Type or paste any text..."
            />
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 shrink-0">
              <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
                Supports camelCase, snake_case, kebab-case, PascalCase, spaces, and mixed inputs.
              </p>
            </div>
          </div>

          {/* Right panel — all case conversions */}
          <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/60">
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3 max-w-5xl">
              {CASE_VARIANTS.map((variant, idx) => {
                const result = results.find(r => r.key === variant.key)
                const value  = result?.value ?? ''
                const color  = ACCENT_COLORS[idx % ACCENT_COLORS.length]
                const copied = copiedKey === variant.key

                return (
                  <div key={variant.key}
                    className="group flex flex-col gap-2 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color }}>
                        {variant.label}
                      </span>
                      <button
                        onClick={() => copy(value, variant.key)}
                        disabled={!value}
                        className="p-1.5 rounded-md opacity-0 group-hover:opacity-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all disabled:opacity-0"
                        style={{ color: copied ? '#22c55e' : undefined }}>
                        {copied ? <CheckIcon /> : <CopyIcon />}
                      </button>
                    </div>
                    <p
                      onClick={() => copy(value, variant.key)}
                      className="font-mono text-sm text-slate-800 dark:text-slate-100 break-all leading-relaxed cursor-pointer select-all"
                    >
                      {value || <span className="text-slate-300 dark:text-slate-600 italic">empty</span>}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

const icon = (d: string) => (
  <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')
