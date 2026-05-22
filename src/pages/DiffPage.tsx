import { useState } from 'react'
import { useDiff } from '../hooks/useDiff'
import DiffToolbar from '../components/DiffToolbar'

interface Props { onHome: () => void }

export default function DiffPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const { left, setLeft, right, setRight, lines, stats } = useDiff()

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <DiffToolbar
          darkMode={darkMode}
          added={stats.added}
          removed={stats.removed}
          onHome={onHome}
          onClear={() => { setLeft(''); setRight('') }}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        {/* Input row */}
        <div className="flex flex-col sm:flex-row shrink-0 border-b border-slate-200 dark:border-slate-700" style={{ height: '35%', minHeight: '160px' }}>
          {/* Original */}
          <div className="flex-1 flex flex-col border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-1.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-[11px] font-semibold text-red-500 dark:text-red-400 uppercase tracking-wider">Original</span>
              <span className="text-[10px] text-slate-400">{left.split('\n').length} lines</span>
            </div>
            <textarea
              value={left}
              onChange={e => setLeft(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-3 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder="Paste original text..."
            />
          </div>
          {/* Modified */}
          <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-1.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-[11px] font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider">Modified</span>
              <span className="text-[10px] text-slate-400">{right.split('\n').length} lines</span>
            </div>
            <textarea
              value={right}
              onChange={e => setRight(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-3 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder="Paste modified text..."
            />
          </div>
        </div>

        {/* Diff output */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 md:overflow-hidden">
          <div className="flex items-center gap-4 px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Diff</span>
            <span className="text-[11px] font-semibold text-green-600 dark:text-green-400">+{stats.added} added</span>
            <span className="text-[11px] font-semibold text-red-500 dark:text-red-400">-{stats.removed} removed</span>
            <span className="text-[11px] text-slate-400">{stats.unchanged} unchanged</span>
          </div>
          <div className="flex-1 overflow-auto">
            {lines.length === 0 ? (
              <div className="flex items-center justify-center h-full text-sm text-slate-400 dark:text-slate-500">
                Paste text in both panels above to see the diff
              </div>
            ) : (
              <table className="w-full font-mono text-xs border-collapse">
                <tbody>
                  {lines.map((line, i) => (
                    <tr key={i} className={
                      line.type === 'added'
                        ? 'bg-green-50 dark:bg-green-900/20'
                        : line.type === 'removed'
                        ? 'bg-red-50 dark:bg-red-900/20'
                        : ''
                    }>
                      <td className="select-none w-10 text-right pr-2 text-[10px] text-slate-300 dark:text-slate-600 border-r border-slate-100 dark:border-slate-800 py-0.5">
                        {line.lineNum.a ?? ''}
                      </td>
                      <td className="select-none w-10 text-right pr-2 text-[10px] text-slate-300 dark:text-slate-600 border-r border-slate-100 dark:border-slate-800 py-0.5">
                        {line.lineNum.b ?? ''}
                      </td>
                      <td className={`w-5 text-center select-none font-bold py-0.5 ${
                        line.type === 'added'   ? 'text-green-600 dark:text-green-400' :
                        line.type === 'removed' ? 'text-red-500 dark:text-red-400'    : 'text-slate-300 dark:text-slate-700'
                      }`}>
                        {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
                      </td>
                      <td className={`pl-2 py-0.5 whitespace-pre ${
                        line.type === 'added'   ? 'text-green-800 dark:text-green-300' :
                        line.type === 'removed' ? 'text-red-700 dark:text-red-300'    : 'text-slate-700 dark:text-slate-300'
                      }`}>
                        {line.text}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
