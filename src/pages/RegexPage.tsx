import { useState } from 'react'
import { useRegex } from '../hooks/useRegex'
import RegexToolbar from '../components/RegexToolbar'

interface Props { onHome: () => void }

const FLAG_DESCRIPTIONS: Record<string, string> = {
  g: 'Global — find all matches',
  i: 'Case insensitive',
  m: 'Multiline — ^ and $ match line boundaries',
}

export default function RegexPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const { pattern, setPattern, flagG, setFlagG, flagI, setFlagI, flagM, setFlagM, testStr, setTestStr, matches, segments, error, flagStr } = useRegex()

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <RegexToolbar
          darkMode={darkMode}
          matchCount={matches.length}
          onHome={onHome}
          onClear={() => { setPattern(''); setTestStr('') }}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left panel — pattern + options */}
          <div className="w-full md:w-80 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col">
            <div className="p-5 flex flex-col gap-5 overflow-y-auto">

              {/* Pattern input */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Pattern</label>
                <div className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden focus-within:border-lime-400 dark:focus-within:border-lime-500 transition-colors">
                  <span className="pl-3 text-slate-400 font-mono text-sm select-none">/</span>
                  <input
                    type="text"
                    value={pattern}
                    onChange={e => setPattern(e.target.value)}
                    spellCheck={false}
                    placeholder="[a-z]+"
                    className="flex-1 py-2 px-1 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none"
                  />
                  <span className="pr-3 text-slate-400 font-mono text-sm select-none">/{flagStr}</span>
                </div>
                {error && (
                  <p className="mt-1.5 text-xs text-red-500 dark:text-red-400 font-mono">{error}</p>
                )}
              </div>

              {/* Flags */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Flags</label>
                <div className="flex flex-col gap-2">
                  {([['g', flagG, setFlagG], ['i', flagI, setFlagI], ['m', flagM, setFlagM]] as const).map(([f, val, set]) => (
                    <label key={f} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={val}
                        onChange={e => set(e.target.checked)}
                        className="w-4 h-4 rounded accent-lime-500 cursor-pointer"
                      />
                      <span className="font-mono text-sm font-bold text-slate-700 dark:text-slate-300 w-4">{f}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{FLAG_DESCRIPTIONS[f]}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Match list */}
              {matches.length > 0 && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                    Matches ({matches.length})
                  </label>
                  <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                    {matches.map((m, i) => (
                      <div key={i} className="flex items-start gap-2 px-3 py-1.5 rounded-lg bg-lime-50 dark:bg-lime-900/20 border border-lime-200 dark:border-lime-700/40">
                        <span className="text-[10px] text-lime-600 dark:text-lime-400 font-bold shrink-0 mt-0.5">#{i + 1}</span>
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-slate-800 dark:text-slate-100 break-all">{m.value}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">index {m.index}, length {m.length}</p>
                          {m.groups.length > 0 && (
                            <p className="text-[10px] text-indigo-500 dark:text-indigo-400 mt-0.5">
                              Groups: {m.groups.map((g, gi) => `$${gi + 1}=${g ?? 'undefined'}`).join(', ')}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right panel — test string + highlighted output */}
          <div className="flex-1 flex flex-col md:overflow-hidden">

            {/* Test string input */}
            <div className="flex flex-col shrink-0 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" style={{ height: '45%', minHeight: '120px' }}>
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Test String</span>
                <span className="text-[11px] text-slate-400">{testStr.length} chars</span>
              </div>
              <textarea
                value={testStr}
                onChange={e => setTestStr(e.target.value)}
                spellCheck={false}
                className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
                placeholder="Enter test string..."
              />
            </div>

            {/* Highlighted output */}
            <div className="flex-1 flex flex-col bg-slate-50 dark:bg-slate-900/60 md:overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Highlighted Matches</span>
                {!error && matches.length === 0 && pattern && (
                  <span className="text-xs text-slate-400 dark:text-slate-500">No matches found</span>
                )}
              </div>
              <div className="flex-1 overflow-auto p-4">
                <pre className="font-mono text-sm leading-relaxed whitespace-pre-wrap break-words text-slate-800 dark:text-slate-100">
                  {segments.map((seg, i) =>
                    seg.isMatch ? (
                      <mark key={i} className="bg-lime-300 dark:bg-lime-700 text-lime-900 dark:text-lime-100 rounded-sm px-0.5">
                        {seg.text}
                      </mark>
                    ) : (
                      <span key={i}>{seg.text}</span>
                    )
                  )}
                </pre>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}
