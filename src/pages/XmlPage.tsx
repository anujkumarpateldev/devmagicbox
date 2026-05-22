import { useState } from 'react'
import { useXml, type XmlMode, type XmlNode } from '../hooks/useXml'
import XmlToolbar from '../components/XmlToolbar'

interface Props { onHome: () => void }

const MODES: { key: XmlMode; label: string }[] = [
  { key: 'pretty', label: 'Pretty' },
  { key: 'minify', label: 'Minify' },
  { key: 'tree',   label: 'Tree' },
]

export default function XmlPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied, setCopied]     = useState(false)
  const { input, setInput, mode, setMode, output, error, tree } = useXml()

  const copyOutput = async () => {
    const text = mode === 'tree' ? '' : output
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* denied */ }
  }

  const hasOutput = mode !== 'tree' ? !!output : false

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <XmlToolbar
          darkMode={darkMode}
          hasOutput={hasOutput}
          justCopied={copied}
          onHome={onHome}
          onCopy={copyOutput}
          onClear={() => setInput('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — input */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Input XML</span>
              <span className="text-[11px] text-slate-400 dark:text-slate-500">
                {input.length} chars
              </span>
            </div>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              spellCheck={false}
              className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
              placeholder="Paste XML here..."
            />
          </div>

          {/* Right — output */}
          <div className="w-full md:w-1/2 flex flex-col bg-white dark:bg-slate-900 md:overflow-hidden">
            {/* Mode tabs */}
            <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-100 dark:border-slate-800 shrink-0">
              {MODES.map(m => (
                <button key={m.key} onClick={() => setMode(m.key)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
                    mode === m.key
                      ? 'bg-orange-500/15 text-orange-600 dark:text-orange-300'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}>
                  {m.label}
                </button>
              ))}
              <div className="flex-1" />
              {mode !== 'tree' && (
                <span className="text-[11px] text-slate-400 dark:text-slate-500">{output.length} chars</span>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/50 text-xs font-mono text-red-600 dark:text-red-400 shrink-0">
                {error}
              </div>
            )}

            {/* Content */}
            {mode === 'tree' ? (
              <div className="flex-1 overflow-auto p-4">
                {tree ? (
                  <div className="font-mono text-sm">
                    <TreeNode node={tree} depth={0} />
                  </div>
                ) : !error && (
                  <p className="text-sm text-slate-400 dark:text-slate-500">Enter valid XML to see the tree view.</p>
                )}
              </div>
            ) : (
              <textarea
                readOnly
                value={output}
                spellCheck={false}
                className="flex-1 resize-none p-4 font-mono text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none leading-relaxed"
                placeholder={error ? '' : 'Formatted output will appear here'}
              />
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

/* ── XML Tree View ── */

function TreeNode({ node, depth }: { node: XmlNode; depth: number }) {
  const [open, setOpen] = useState(true)
  const pad = depth * 16

  if (node.type === 'text') {
    return (
      <div style={{ paddingLeft: pad }} className="py-0.5">
        <span className="text-emerald-600 dark:text-emerald-400">{node.value}</span>
      </div>
    )
  }
  if (node.type === 'comment') {
    return (
      <div style={{ paddingLeft: pad }} className="py-0.5 text-slate-400 dark:text-slate-500">
        {'<!-- '}{node.value}{' -->'}
      </div>
    )
  }
  if (node.type === 'cdata') {
    return (
      <div style={{ paddingLeft: pad }} className="py-0.5 text-amber-600 dark:text-amber-400">
        {'<![CDATA['}{node.value}{']]>'}
      </div>
    )
  }
  if (node.type === 'element') {
    const hasKids = (node.children?.length ?? 0) > 0
    const attrs = Object.entries(node.attrs ?? {})
    return (
      <div>
        <div
          style={{ paddingLeft: pad }}
          className="flex items-start gap-1 py-0.5 group cursor-pointer select-none"
          onClick={() => hasKids && setOpen(o => !o)}
        >
          <span className="text-slate-400 dark:text-slate-500 w-3 shrink-0 mt-0.5 text-[10px]">
            {hasKids ? (open ? '▾' : '▸') : ' '}
          </span>
          <span>
            <span className="text-indigo-600 dark:text-indigo-400">{'<'}{node.name}</span>
            {attrs.map(([k, v]) => (
              <span key={k}>
                {' '}
                <span className="text-amber-600 dark:text-amber-400">{k}</span>
                <span className="text-slate-400 dark:text-slate-500">{'="'}</span>
                <span className="text-emerald-600 dark:text-emerald-400">{v}</span>
                <span className="text-slate-400 dark:text-slate-500">{'"'}</span>
              </span>
            ))}
            <span className="text-indigo-600 dark:text-indigo-400">{'>'}</span>
            {!hasKids && <span className="text-indigo-600 dark:text-indigo-400">{'</'}{node.name}{'>'}</span>}
          </span>
        </div>
        {open && hasKids && (
          <>
            {node.children!.map((child, i) => <TreeNode key={i} node={child} depth={depth + 1} />)}
            <div style={{ paddingLeft: pad + 16 }} className="py-0.5">
              <span className="text-indigo-600 dark:text-indigo-400">{'</'}{node.name}{'>'}</span>
            </div>
          </>
        )}
      </div>
    )
  }
  return null
}
