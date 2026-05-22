import { useState } from 'react'
import { useHtmlEntity, COMMON_ENTITIES } from '../hooks/useHtmlEntity'
import HtmlEntityToolbar from '../components/HtmlEntityToolbar'

interface Props { onHome: () => void }

export default function HtmlEntityPage({ onHome }: Props) {
  const [darkMode,     setDarkMode]     = useState(false)
  const [copied,       setCopied]       = useState(false)
  const [showEntities, setShowEntities] = useState(false)
  const { direction, mode, setMode, input, setInput, output, error, swap } = useHtmlEntity()

  const copyOutput = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  const leftLabel  = direction === 'encode' ? 'HTML / Plain Text' : 'Encoded Entities'
  const rightLabel = direction === 'encode' ? 'Encoded Entities'  : 'HTML / Plain Text'

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <HtmlEntityToolbar
          darkMode={darkMode}
          direction={direction}
          hasOutput={!!output}
          justCopied={copied}
          onHome={onHome}
          onSwap={swap}
          onCopy={copyOutput}
          onClear={() => setInput('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        {/* Options bar */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-white/10 shrink-0"
          style={{ background: 'rgba(26,37,53,0.7)' }}>
          {direction === 'encode' && (
            <>
              <span className="text-xs text-white/50 shrink-0">Mode</span>
              {(['named', 'numeric'] as const).map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                    mode === m
                      ? 'bg-rose-600/70 text-white'
                      : 'bg-white/10 text-white/60 hover:bg-white/15'
                  }`}>
                  {m === 'named' ? 'Named (&amp;)' : 'Numeric (&#38;)'}
                </button>
              ))}
              <div className="w-px h-4 bg-white/15" />
            </>
          )}
          <button onClick={() => setShowEntities(s => !s)}
            className="text-xs text-white/50 hover:text-white/80 transition-colors">
            {showEntities ? 'Hide' : 'Show'} reference table
          </button>
        </div>

        {/* Reference table */}
        {showEntities && (
          <div className="border-b border-white/10 px-4 py-3 overflow-x-auto shrink-0"
            style={{ background: 'rgba(26,37,53,0.5)' }}>
            <table className="text-[11px] font-mono w-full min-w-max">
              <thead>
                <tr className="text-white/40 text-left">
                  <th className="pr-6 pb-1 font-semibold">Char</th>
                  <th className="pr-6 pb-1 font-semibold">Named</th>
                  <th className="pr-6 pb-1 font-semibold">Numeric</th>
                </tr>
              </thead>
              <tbody>
                {COMMON_ENTITIES.map(e => (
                  <tr key={e.named} className="text-white/70">
                    <td className="pr-6 py-0.5 text-white font-bold">{e.char}</td>
                    <td className="pr-6 py-0.5 text-rose-300">{e.named}</td>
                    <td className="pr-6 py-0.5 text-amber-300">{e.numeric}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — input */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{leftLabel}</span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">{input.length} chars</span>
            </div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder={direction === 'encode' ? 'Paste HTML here...' : 'Paste encoded entities here...'}
            />
          </div>

          {/* Right — output */}
          <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-900/60 md:overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{rightLabel}</span>
              {error
                ? <span className="text-[11px] text-red-400 font-medium">Error</span>
                : <span className="text-[11px] text-slate-400 dark:text-slate-500">{output.length} chars</span>}
            </div>
            {error ? (
              <div className="m-4 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-xs font-mono text-red-600 dark:text-red-400">
                {error}
              </div>
            ) : (
              <textarea
                readOnly
                value={output}
                spellCheck={false}
                className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
                placeholder="Output will appear here"
              />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
