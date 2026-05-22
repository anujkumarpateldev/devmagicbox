import { useState } from 'react'
import { useHttpStatus, GROUP_META } from '../hooks/useHttpStatus'
import HttpStatusToolbar from '../components/HttpStatusToolbar'

interface Props { onHome: () => void }

export default function HttpStatusPage({ onHome }: Props) {
  const [darkMode,  setDarkMode]  = useState(false)
  const [copiedCode, setCopiedCode] = useState<number | null>(null)
  const { query, setQuery, filtered, grouped } = useHttpStatus()

  const copyCode = async (code: number) => {
    try {
      await navigator.clipboard.writeText(String(code))
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <HttpStatusToolbar
          darkMode={darkMode}
          resultCount={filtered.length}
          onHome={onHome}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        {/* Search bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 shrink-0"
          style={{ background: 'rgba(26,37,53,0.7)' }}>
          <div className="max-w-xl flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 border border-white/15 focus-within:border-green-400/50 transition-colors">
            <SearchIcon />
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search by code, name or description..."
              className="flex-1 bg-transparent text-sm text-white/90 placeholder-white/30 outline-none"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-white/40 hover:text-white/70 transition-colors">
                <ClearIcon />
              </button>
            )}
          </div>
        </div>

        {/* Catalog */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            {grouped.size === 0 ? (
              <div className="flex items-center justify-center py-20 text-slate-400 dark:text-slate-500 text-sm">
                No status codes match "{query}"
              </div>
            ) : (
              Array.from(grouped.entries()).map(([group, codes]) => {
                const meta = GROUP_META[group as keyof typeof GROUP_META]
                return (
                  <div key={group} className="mb-10">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-2xl font-black font-mono" style={{ color: meta.color }}>{group}</span>
                      <span className="text-sm font-bold text-white/60">{meta.label}</span>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.border}` }}>
                        {codes.length} code{codes.length !== 1 ? 's' : ''}
                      </span>
                      <div className="flex-1 h-px" style={{ background: meta.border }} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {codes.map(c => (
                        <div key={c.code}
                          className="group flex gap-4 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors cursor-default"
                          onClick={() => copyCode(c.code)}>
                          <div className="shrink-0">
                            <span className="font-mono text-2xl font-black" style={{ color: meta.color }}>{c.code}</span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">{c.name}</p>
                              <span className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" title="Copy code">
                                {copiedCode === c.code ? <CheckIcon /> : <CopyIcon />}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{c.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

const icon = (d: string, size = 14) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const SearchIcon = () => icon('M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z', 16)
const ClearIcon  = () => icon('M6 18L18 6M6 6l12 12', 14)
const CopyIcon   = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z', 13)
const CheckIcon  = () => icon('M5 13l4 4L19 7', 13)
