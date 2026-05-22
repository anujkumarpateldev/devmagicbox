import { useState } from 'react'
import { useUrlEncoder } from '../hooks/useUrlEncoder'
import UrlEncoderToolbar from '../components/UrlEncoderToolbar'

interface Props { onHome: () => void }

export default function UrlEncoderPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied,   setCopied]   = useState(false)
  const { direction, mode, setMode, input, setInput, output, error, swap } = useUrlEncoder()

  const copyOutput = async () => {
    if (!output) return
    try {
      await navigator.clipboard.writeText(output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  const leftLabel  = direction === 'encode' ? 'Plain Text' : 'Encoded'
  const rightLabel = direction === 'encode' ? 'Encoded'    : 'Plain Text'

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <UrlEncoderToolbar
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

        {/* Mode selector */}
        <div className="flex items-center gap-3 px-4 py-2 border-b border-white/10 shrink-0"
          style={{ background: 'rgba(26,37,53,0.7)' }}>
          <span className="text-xs text-white/50">Mode</span>
          {(['component', 'full'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                mode === m
                  ? 'bg-teal-600/70 text-white'
                  : 'bg-white/10 text-white/60 hover:bg-white/15'
              }`}>
              {m === 'component' ? 'encodeURIComponent' : 'encodeURI'}
            </button>
          ))}
          <span className="text-[11px] text-white/30 hidden sm:block">
            {mode === 'component'
              ? 'Encodes all special chars including / ? & = (use for query values)'
              : 'Preserves / ? & = (use for full URLs)'}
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
              placeholder={direction === 'encode' ? 'Paste text to encode...' : 'Paste encoded URL to decode...'}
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
