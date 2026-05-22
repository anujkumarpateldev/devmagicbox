import { useState } from 'react'
import { useSql, SQL_DIALECTS } from '../hooks/useSql'
import SqlToolbar from '../components/SqlToolbar'

interface Props { onHome: () => void }

const INDENT_OPTIONS = [2, 4]

export default function SqlPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied, setCopied]     = useState(false)
  const { input, setInput, dialect, setDialect, tabWidth, setTabWidth, output, error } = useSql()

  const copyOutput = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <SqlToolbar
          darkMode={darkMode}
          hasOutput={!!output}
          justCopied={copied}
          onHome={onHome}
          onCopy={copyOutput}
          onClear={() => setInput('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        {/* Options bar */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-white/10 shrink-0"
          style={{ background: 'rgba(26,37,53,0.7)' }}>
          <label className="text-xs text-white/50 shrink-0">Dialect</label>
          <select
            value={dialect}
            onChange={e => setDialect(e.target.value as never)}
            className="text-xs bg-white/10 text-white/80 border border-white/15 rounded-md px-2 py-1 outline-none cursor-pointer hover:bg-white/15 transition-colors">
            {SQL_DIALECTS.map(d => (
              <option key={d.value} value={d.value} className="bg-slate-800">{d.label}</option>
            ))}
          </select>

          <div className="w-px h-4 bg-white/15" />

          <label className="text-xs text-white/50 shrink-0">Indent</label>
          <div className="flex gap-1">
            {INDENT_OPTIONS.map(n => (
              <button key={n} onClick={() => setTabWidth(n)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  tabWidth === n
                    ? 'bg-blue-600/80 text-white'
                    : 'bg-white/10 text-white/60 hover:bg-white/15'
                }`}>
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — raw input */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Raw SQL</span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">{input.length} chars</span>
            </div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder="Paste SQL here..."
            />
          </div>

          {/* Right — formatted */}
          <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-900/60 md:overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Formatted</span>
              {error ? (
                <span className="text-[11px] text-red-400 font-medium">Error</span>
              ) : (
                <span className="text-[11px] text-slate-400 dark:text-slate-500">{output.length} chars</span>
              )}
            </div>

            {error ? (
              <div className="m-4 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-xs font-mono text-red-600 dark:text-red-400 leading-relaxed">
                {error}
              </div>
            ) : (
              <textarea
                readOnly
                value={output}
                spellCheck={false}
                className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
                placeholder="Formatted SQL will appear here"
              />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
