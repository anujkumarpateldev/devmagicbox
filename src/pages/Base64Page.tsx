import { useState } from 'react'
import { useBase64 } from '../hooks/useBase64'
import Base64Toolbar from '../components/Base64Toolbar'

interface Props { onHome: () => void }

export default function Base64Page({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied,   setCopied]   = useState(false)
  const { direction, urlSafe, setUrlSafe, input, setInput, output, error, swap } = useBase64()

  const copyOutput = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  const leftLabel  = direction === 'encode' ? 'Plain Text' : 'Base64'
  const rightLabel = direction === 'encode' ? 'Base64'     : 'Plain Text'

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <Base64Toolbar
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
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={urlSafe}
              onChange={e => setUrlSafe(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-fuchsia-500 cursor-pointer"
            />
            <span className="text-xs text-white/70">URL-safe</span>
          </label>
          <span className="text-[11px] text-white/30 hidden sm:block">
            Replaces + with - and / with _ (no padding)
          </span>
        </div>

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
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed break-all"
              placeholder={direction === 'encode' ? 'Enter text to encode...' : 'Paste Base64 string...'}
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
                className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed break-all"
                placeholder="Output will appear here"
              />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
