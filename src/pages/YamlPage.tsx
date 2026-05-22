import { useState } from 'react'
import { useYamlJson } from '../hooks/useYamlJson'
import YamlToolbar from '../components/YamlToolbar'

interface Props { onHome: () => void }

export default function YamlPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied, setCopied]     = useState(false)
  const { direction, input, setInput, output, error, swap, loadSample } = useYamlJson()

  const leftLabel  = direction === 'yaml-to-json' ? 'YAML' : 'JSON'
  const rightLabel = direction === 'yaml-to-json' ? 'JSON' : 'YAML'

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
        <YamlToolbar
          darkMode={darkMode}
          direction={direction}
          hasOutput={!!output}
          justCopied={copied}
          onHome={onHome}
          onSwap={swap}
          onCopy={copyOutput}
          onSample={loadSample}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — input */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: direction === 'yaml-to-json' ? '#6ee7b7' : '#93c5fd' }}>
                {leftLabel}
              </span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">{input.length} chars</span>
            </div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder={`Paste ${leftLabel} here...`}
            />
          </div>

          {/* Right — output */}
          <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-900/60 md:overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: direction === 'yaml-to-json' ? '#93c5fd' : '#6ee7b7' }}>
                {rightLabel}
              </span>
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
                placeholder="Output will appear here"
              />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}
