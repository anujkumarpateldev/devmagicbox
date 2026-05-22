import { useState } from 'react'
import LoremToolbar from '../components/LoremToolbar'
import { useLoremIpsum } from '../hooks/useLoremIpsum'
import type { LoremType } from '../hooks/useLoremIpsum'

interface Props { onHome: () => void }

const TYPE_OPTIONS: { value: LoremType; label: string }[] = [
  { value: 'words',      label: 'Words' },
  { value: 'sentences',  label: 'Sentences' },
  { value: 'paragraphs', label: 'Paragraphs' },
]

const COUNT_PRESETS = [1, 3, 5, 10]

export default function LoremPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied, setCopied] = useState(false)
  const { options, output, regenerate, updateOption } = useLoremIpsum()

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div
        className="flex flex-col min-h-screen md:h-screen"
        style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}
      >
        <LoremToolbar
          darkMode={darkMode}
          hasCopied={copied}
          onHome={onHome}
          onGenerate={() => regenerate()}
          onCopy={handleCopy}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left panel: Options */}
          <div className="w-full md:w-64 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">

            {/* Type */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Type</p>
              <div className="flex flex-col gap-1.5">
                {TYPE_OPTIONS.map(t => (
                  <button
                    key={t.value}
                    onClick={() => updateOption('type', t.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                      options.type === t.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Count */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Count</p>
              <div className="grid grid-cols-4 gap-1.5 mb-3">
                {COUNT_PRESETS.map(n => (
                  <button
                    key={n}
                    onClick={() => updateOption('count', n)}
                    className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      options.count === n
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={200}
                value={options.count}
                onChange={e => {
                  const v = Math.max(1, Math.min(200, parseInt(e.target.value) || 1))
                  updateOption('count', v)
                }}
                className="w-full text-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              <p className="text-[10px] text-slate-400 mt-1">Max 200</p>
            </div>

            {/* Options */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Options</p>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.startWithLorem}
                  onChange={e => updateOption('startWithLorem', e.target.checked)}
                  className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                />
                <span className="text-sm text-slate-600 dark:text-slate-300">Start with Lorem ipsum</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.htmlMode}
                  onChange={e => updateOption('htmlMode', e.target.checked)}
                  className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                />
                <span className="text-sm text-slate-600 dark:text-slate-300">HTML mode</span>
              </label>
              {options.htmlMode && (
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  Wraps in {options.type === 'paragraphs' ? '<p>' : '<span>'} tags
                </p>
              )}
            </div>

            {/* Generate button (mobile) */}
            <div className="p-5 md:hidden">
              <button
                onClick={() => regenerate()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
              >
                <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Generate
              </button>
            </div>
          </div>

          {/* Right panel: Output */}
          <div className="flex-1 flex flex-col md:overflow-hidden bg-slate-50 dark:bg-slate-800">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {options.count} {options.type}
                {options.htmlMode ? ' · HTML' : ''}
              </span>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  copied
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {copied
                  ? <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  : <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                }
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <textarea
                readOnly
                value={output}
                className={`w-full h-full min-h-[300px] text-sm leading-relaxed resize-none bg-transparent border-none outline-none ${
                  options.htmlMode
                    ? 'font-mono text-slate-700 dark:text-slate-300'
                    : 'font-serif text-slate-700 dark:text-slate-200'
                }`}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
