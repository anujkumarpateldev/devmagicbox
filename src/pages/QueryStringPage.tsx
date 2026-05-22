import { useState } from 'react'
import { useQueryString } from '../hooks/useQueryString'
import QueryStringToolbar from '../components/QueryStringToolbar'

interface Props { onHome: () => void }

type ViewMode = 'table' | 'json'

export default function QueryStringPage({ onHome }: Props) {
  const [darkMode,  setDarkMode]  = useState(false)
  const [view,      setView]      = useState<ViewMode>('table')
  const [copied,    setCopied]    = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const { input, setInput, params, rawQuery, baseUrl, asJson, error } = useQueryString()

  const copyJson = async () => {
    if (!asJson) return
    try {
      await navigator.clipboard.writeText(asJson)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  const copyVal = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <QueryStringToolbar
          darkMode={darkMode}
          paramCount={params.length}
          justCopied={copied}
          hasJson={!!asJson}
          onHome={onHome}
          onCopyJson={copyJson}
          onClear={() => setInput('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — input */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">URL or Query String</span>
            </div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed break-all"
              placeholder="Paste a URL or query string..."
            />

            {/* Breakdown */}
            {(baseUrl || rawQuery) && !error && (
              <div className="border-t border-slate-100 dark:border-slate-800 p-4 flex flex-col gap-2 shrink-0">
                {baseUrl && (
                  <div className="flex items-start gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 w-16 shrink-0 mt-0.5">Base URL</span>
                    <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400 break-all">{baseUrl}</span>
                  </div>
                )}
                {rawQuery && (
                  <div className="flex items-start gap-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 w-16 shrink-0 mt-0.5">Query</span>
                    <span className="font-mono text-xs text-amber-600 dark:text-amber-400 break-all">{rawQuery}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right — params */}
          <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-900/60 md:overflow-hidden">
            {/* View tabs */}
            <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              {(['table', 'json'] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    view === v
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-300'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}>
                  {v === 'table' ? 'Table' : 'JSON'}
                </button>
              ))}
            </div>

            {error ? (
              <div className="m-4 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-xs font-mono text-red-600 dark:text-red-400">{error}</div>
            ) : view === 'table' ? (
              <div className="flex-1 overflow-auto">
                {params.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-sm text-slate-400 dark:text-slate-500">
                    No query params found
                  </div>
                ) : (
                  <table className="w-full text-sm border-collapse">
                    <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800">
                      <tr>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-1/3">Key</th>
                        <th className="text-left px-4 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Value</th>
                        <th className="w-10" />
                      </tr>
                    </thead>
                    <tbody>
                      {params.map((p, i) => (
                        p.values.map((v, vi) => (
                          <tr key={`${i}-${vi}`} className="border-t border-slate-100 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-800/60">
                            <td className="px-4 py-2.5 font-mono text-xs text-sky-600 dark:text-sky-400 font-semibold align-top">
                              {vi === 0 ? p.key : ''}
                              {p.isArray && vi === 0 && (
                                <span className="ml-1 text-[9px] bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 px-1 rounded">array</span>
                              )}
                            </td>
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-700 dark:text-slate-300 break-all">{v}</td>
                            <td className="px-2 py-2.5">
                              <button onClick={() => copyVal(v, `${i}-${vi}`)}
                                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                style={{ color: copiedKey === `${i}-${vi}` ? '#22c55e' : undefined }}>
                                {copiedKey === `${i}-${vi}` ? <CheckIcon /> : <CopyIcon />}
                              </button>
                            </td>
                          </tr>
                        ))
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ) : (
              <textarea
                readOnly
                value={asJson}
                spellCheck={false}
                className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
                placeholder="JSON output will appear here"
              />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

const icon = (d: string) => (
  <svg width={13} height={13} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')
