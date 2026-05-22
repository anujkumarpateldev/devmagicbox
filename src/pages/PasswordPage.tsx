import { useState } from 'react'
import { usePassword, charsetFor, type PasswordOptions, type Strength } from '../hooks/usePassword'
import PasswordToolbar from '../components/PasswordToolbar'

interface Props { onHome: () => void }

/* ── Strength metadata ── */

const STRENGTH: Record<Strength, { label: string; bar: string; text: string; bars: number }> = {
  'weak':        { label: 'Weak',        bar: 'bg-red-500',    text: 'text-red-500',    bars: 1 },
  'fair':        { label: 'Fair',        bar: 'bg-amber-500',  text: 'text-amber-500',  bars: 2 },
  'strong':      { label: 'Strong',      bar: 'bg-blue-500',   text: 'text-blue-500',   bars: 3 },
  'very-strong': { label: 'Very Strong', bar: 'bg-green-500',  text: 'text-green-500',  bars: 4 },
}

const CHAR_ROWS = [
  { key: 'uppercase', label: 'Uppercase', sample: 'A–Z'  },
  { key: 'lowercase', label: 'Lowercase', sample: 'a–z'  },
  { key: 'digits',    label: 'Digits',    sample: '0–9'  },
  { key: 'symbols',   label: 'Symbols',   sample: '!@#…' },
] as const

const COUNTS = [1, 5, 10, 20, 50]

/* ── Component ── */

export default function PasswordPage({ onHome }: Props) {
  const [darkMode, setDarkMode]     = useState(false)
  const [copiedIdx, setCopiedIdx]   = useState<number | null>(null)
  const [copiedAll, setCopiedAll]   = useState(false)

  const { opts, setOpts, passwords, regenerate, entropy, strength } = usePassword()

  const noCharset = !opts.uppercase && !opts.lowercase && !opts.digits && !opts.symbols
  const sm = STRENGTH[strength]

  /* ── Actions ── */

  const copyOne = async (pw: string, i: number) => {
    try {
      await navigator.clipboard.writeText(pw)
      setCopiedIdx(i)
      setTimeout(() => setCopiedIdx(null), 1500)
    } catch { /* clipboard denied */ }
  }

  const copyAll = async () => {
    try {
      await navigator.clipboard.writeText(passwords.join('\n'))
      setCopiedAll(true)
      setTimeout(() => setCopiedAll(false), 1500)
    } catch { /* clipboard denied */ }
  }

  const exportTxt = () => {
    const blob = new Blob([passwords.join('\n')], { type: 'text/plain' })
    const url  = URL.createObjectURL(blob)
    const a    = Object.assign(document.createElement('a'), { href: url, download: 'passwords.txt' })
    a.click()
    URL.revokeObjectURL(url)
  }

  const toggle = (key: keyof Pick<PasswordOptions, 'uppercase' | 'lowercase' | 'digits' | 'symbols' | 'excludeAmbiguous'>) =>
    setOpts(o => ({ ...o, [key]: !o[key] }))

  const charsetSize = charsetFor(opts).length

  /* ── Render ── */

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <PasswordToolbar
          darkMode={darkMode}
          hasPasswords={passwords.length > 0}
          justCopied={copiedAll}
          onHome={onHome}
          onGenerate={regenerate}
          onCopyAll={copyAll}
          onExport={exportTxt}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* ── Left panel: options ── */}
          <div className="w-full md:w-72 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">
            <div className="p-5 flex flex-col gap-6">

              {/* Length */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Length</span>
                  <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400 tabular-nums w-10 text-right">{opts.length}</span>
                </div>
                <input
                  type="range" min={4} max={128} value={opts.length}
                  onChange={e => setOpts(o => ({ ...o, length: Number(e.target.value) }))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer accent-indigo-600 bg-slate-200 dark:bg-slate-700"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1.5">
                  <span>4</span><span>32</span><span>64</span><span>128</span>
                </div>
              </div>

              {/* Character sets */}
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-3">Characters</span>
                <div className="flex flex-col gap-3">
                  {CHAR_ROWS.map(({ key, label, sample }) => (
                    <label key={key} className="flex items-center gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={opts[key] as boolean}
                        onChange={() => toggle(key)}
                        className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300 flex-1">{label}</span>
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">{sample}</span>
                    </label>
                  ))}

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                    <label className="flex items-center gap-3 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={opts.excludeAmbiguous}
                        onChange={() => toggle('excludeAmbiguous')}
                        className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                      />
                      <span className="text-sm text-slate-700 dark:text-slate-300 flex-1">Exclude ambiguous</span>
                      <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500">0Ol1I</span>
                    </label>
                  </div>
                </div>

                {/* Charset size pill */}
                {!noCharset && (
                  <p className="mt-3 text-[11px] text-slate-400 dark:text-slate-500">
                    Pool: <span className="font-semibold text-slate-500 dark:text-slate-400">{charsetSize}</span> chars
                  </p>
                )}
              </div>

              {/* Count */}
              <div>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-3">Count</span>
                <div className="flex gap-2 flex-wrap">
                  {COUNTS.map(n => (
                    <button key={n}
                      onClick={() => setOpts(o => ({ ...o, quantity: n }))}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        opts.quantity === n
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Generate (mobile only) */}
              <button onClick={regenerate} disabled={noCharset}
                className="md:hidden flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <RefreshIcon size={16} /> Generate
              </button>
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="flex-1 flex flex-col md:overflow-hidden">

            {/* Strength bar */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0">
              {noCharset ? (
                <span className="text-xs text-slate-400 dark:text-slate-500">Select character sets to see strength</span>
              ) : (
                <>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className={`h-2 w-7 rounded-full transition-colors ${i <= sm.bars ? sm.bar : 'bg-slate-200 dark:bg-slate-700'}`} />
                    ))}
                  </div>
                  <span className={`text-xs font-bold ${sm.text}`}>{sm.label}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">{entropy} bits</span>
                  <div className="flex-1" />
                  <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">
                    {opts.length} chars · {charsetSize}-symbol pool
                  </span>
                </>
              )}
            </div>

            {/* Password list */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {noCharset ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 py-16 text-slate-400 dark:text-slate-500">
                  <svg width={40} height={40} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                  <p className="text-sm">Select at least one character set</p>
                </div>
              ) : (
                <div className="flex flex-col gap-2 max-w-2xl mx-auto">
                  {passwords.map((pw, i) => (
                    <div key={i}
                      className="group flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 transition-colors">
                      <span className="flex-1 text-sm font-mono text-slate-800 dark:text-slate-100 tracking-wide break-all select-all">
                        {pw}
                      </span>
                      <button
                        onClick={() => copyOne(pw, i)}
                        className="shrink-0 p-1.5 rounded-lg transition-colors hover:bg-indigo-50 dark:hover:bg-indigo-900/20 opacity-40 group-hover:opacity-100"
                        style={{ color: copiedIdx === i ? '#22c55e' : undefined }}
                        title="Copy">
                        {copiedIdx === i ? <CheckIcon /> : <CopyIcon />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

/* ── Icons ── */

const icon = (d: string, size = 14) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const RefreshIcon = ({ size = 14 }) => icon('M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15', size)
const CopyIcon    = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon   = () => icon('M5 13l4 4L19 7')
