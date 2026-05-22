import { useState } from 'react'
import { useTextInspector } from '../hooks/useTextInspector'
import TextInspectorToolbar from '../components/TextInspectorToolbar'

interface Props { onHome: () => void }

const STAT_ROWS = [
  { key: 'chars',        label: 'Characters',          color: '#818cf8' },
  { key: 'charsNoSpace', label: 'Chars (no spaces)',   color: '#60a5fa' },
  { key: 'words',        label: 'Words',               color: '#34d399' },
  { key: 'uniqueWords',  label: 'Unique words',        color: '#4ade80' },
  { key: 'lines',        label: 'Lines',               color: '#fbbf24' },
  { key: 'nonEmptyLines',label: 'Non-empty lines',     color: '#fb923c' },
  { key: 'sentences',    label: 'Sentences',           color: '#f87171' },
  { key: 'paragraphs',   label: 'Paragraphs',          color: '#c084fc' },
  { key: 'avgWordLen',   label: 'Avg word length',     color: '#67e8f9' },
] as const

const OPERATIONS = [
  { key: 'trimLines',        label: 'Trim Lines',         desc: 'Strip leading/trailing spaces on each line' },
  { key: 'removeEmptyLines', label: 'Remove Empty Lines', desc: 'Delete blank lines' },
  { key: 'sortAsc',          label: 'Sort A → Z',         desc: 'Sort lines alphabetically ascending' },
  { key: 'sortDesc',         label: 'Sort Z → A',         desc: 'Sort lines alphabetically descending' },
  { key: 'dedupeLines',      label: 'Deduplicate',        desc: 'Remove duplicate lines' },
  { key: 'reverseLines',     label: 'Reverse Lines',      desc: 'Flip line order' },
  { key: 'normalizeSpaces',  label: 'Normalize Spaces',   desc: 'Collapse multiple spaces/blank lines' },
  { key: 'lowercase',        label: 'lowercase',          desc: 'Convert all text to lowercase' },
  { key: 'uppercase',        label: 'UPPERCASE',          desc: 'Convert all text to uppercase' },
] as const

export default function TextInspectorPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied,   setCopied]   = useState(false)
  const { text, setText, stats, ops, undo, canUndo } = useTextInspector()

  const copyText = async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <TextInspectorToolbar
          darkMode={darkMode}
          charCount={stats.chars}
          wordCount={stats.words}
          onHome={onHome}
          onClear={() => setText('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — text input */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Text</span>
              <div className="flex items-center gap-2">
                {canUndo && (
                  <button onClick={undo}
                    className="text-[11px] text-indigo-500 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium transition-colors">
                    Undo
                  </button>
                )}
                <button onClick={copyText} disabled={!text}
                  className="text-[11px] font-medium transition-colors disabled:opacity-40"
                  style={{ color: copied ? '#22c55e' : undefined }}
                  title="Copy text">
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder="Paste or type text here..."
            />
          </div>

          {/* Right — stats + operations */}
          <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-900/60 md:overflow-hidden overflow-y-auto">
            <div className="p-5 flex flex-col gap-6">

              {/* Stats grid */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Statistics</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STAT_ROWS.map(row => (
                    <div key={row.key} className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <p className="text-[10px] font-semibold uppercase tracking-wider mb-1" style={{ color: row.color }}>
                        {row.label}
                      </p>
                      <p className="font-mono text-lg font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                        {stats[row.key]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Operations */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Operations</p>
                <div className="flex flex-col gap-2">
                  {OPERATIONS.map(op => (
                    <button
                      key={op.key}
                      onClick={() => ops[op.key]()}
                      disabled={!text}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 hover:border-pink-300 dark:hover:border-pink-600 hover:bg-pink-50 dark:hover:bg-pink-900/10 transition-colors text-left disabled:opacity-40 disabled:cursor-not-allowed group">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 group-hover:text-pink-700 dark:group-hover:text-pink-300 transition-colors">
                        {op.label}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:block">
                        {op.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
