import { useState, useRef, useCallback } from 'react'
import { useHash, ALGORITHMS, fmtBytes, type AlgoMeta } from '../hooks/useHash'
import HashToolbar from '../components/HashToolbar'

interface Props { onHome: () => void }

export default function HashPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const { mode, setMode, text, setText, file, loadFile, results, loading, uppercase, setUppercase, clear, loadSample, fmt } = useHash()
  const fileRef = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState<string | null>(null)

  const copy = (val: string, key: string) => {
    navigator.clipboard.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) { setMode('file'); loadFile(f) }
  }, [loadFile, setMode])

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) loadFile(f)
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <HashToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={clear}
          onLoadSample={loadSample}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">
          {/* ── Left panel ── */}
          <div className="w-full md:w-96 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">
            {/* Mode tabs */}
            <div className="flex border-b border-slate-100 dark:border-slate-800 shrink-0">
              {(['text', 'file'] as const).map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    mode === m
                      ? 'text-orange-600 dark:text-orange-400 border-b-2 border-orange-500'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}>
                  {m === 'text' ? 'Text Input' : 'File / Drop'}
                </button>
              ))}
            </div>

            <div className="flex flex-col flex-1 p-4 gap-4">
              {mode === 'text' ? (
                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder="Enter text to hash…"
                  className="flex-1 min-h-48 resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm px-3 py-2.5 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-orange-500/30 placeholder:text-slate-400 placeholder:font-sans"
                />
              ) : (
                <div
                  onDragOver={e => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                  className="flex-1 min-h-48 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10 transition-colors">
                  {file ? (
                    <>
                      <FileDocIcon />
                      <div className="text-center">
                        <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">{file.name}</div>
                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{fmtBytes(file.size)}</div>
                      </div>
                      <span className="text-xs text-orange-500">Click to replace</span>
                    </>
                  ) : (
                    <>
                      <UploadIcon />
                      <div className="text-center">
                        <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">Drop a file here</div>
                        <div className="text-xs text-slate-400 mt-0.5">or click to browse</div>
                      </div>
                    </>
                  )}
                  <input ref={fileRef} type="file" className="hidden" onChange={handleFilePick} />
                </div>
              )}

              {/* Byte / char stats */}
              {mode === 'text' && text && (
                <div className="flex gap-3 text-xs text-slate-400">
                  <span>{text.length.toLocaleString()} chars</span>
                  <span>{new TextEncoder().encode(text).length.toLocaleString()} bytes</span>
                </div>
              )}

              {/* Options */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 mt-auto">
                <button
                  onClick={() => setUppercase(u => !u)}
                  className="flex items-center gap-2 cursor-pointer select-none">
                  <div className={`w-9 h-5 rounded-full transition-colors relative ${uppercase ? 'bg-orange-500' : 'bg-slate-200 dark:bg-slate-700'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${uppercase ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">Uppercase output</span>
                </button>
              </div>
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-3xl mx-auto flex flex-col gap-4">
              {loading && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <SpinIcon className="animate-spin" /> Computing hashes…
                </div>
              )}

              {ALGORITHMS.map(algo => (
                <HashCard
                  key={algo.key}
                  algo={algo}
                  value={fmt(results[algo.key])}
                  copied={copied === algo.key}
                  onCopy={() => copy(fmt(results[algo.key]), algo.key)}
                />
              ))}

              {/* Legend */}
              <div className="mt-2 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50">
                <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                  <strong>MD5 &amp; SHA-1</strong> are cryptographically broken — do not use them for security-sensitive purposes (passwords, signatures, certificates). Use <strong>SHA-256</strong> or stronger for integrity checks and modern applications.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Hash result card ───────────────────────────────────────────────────── */

const ALGO_STYLES: Record<string, { bg: string; border: string; badge: string; dot: string }> = {
  md5:  { bg: 'bg-red-50 dark:bg-red-900/10',    border: 'border-red-200 dark:border-red-800/50',    badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',     dot: 'bg-red-400'    },
  sha1: { bg: 'bg-orange-50 dark:bg-orange-900/10', border: 'border-orange-200 dark:border-orange-800/50', badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400', dot: 'bg-orange-400' },
  sha2: { bg: 'bg-white dark:bg-slate-800/50',    border: 'border-slate-200 dark:border-slate-700',  badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400', dot: 'bg-emerald-400' },
}

function HashCard({ algo, value, copied, onCopy }: {
  algo: AlgoMeta
  value: string
  copied: boolean
  onCopy: () => void
}) {
  const s = ALGO_STYLES[algo.family] ?? ALGO_STYLES.sha2
  const hasValue = !!value

  return (
    <div className={`rounded-xl border p-4 transition-all ${s.bg} ${s.border}`}>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${s.badge}`}>{algo.label}</span>
        <span className="text-xs text-slate-400 dark:text-slate-500">{algo.bits} bits · {algo.bits / 4} hex chars</span>
        {algo.deprecated && (
          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/50">
            Deprecated
          </span>
        )}
        {!algo.deprecated && (
          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">
            Recommended
          </span>
        )}
      </div>

      <div className="flex items-start gap-2">
        <code className={`flex-1 text-xs font-mono break-all leading-relaxed select-all ${
          hasValue ? 'text-slate-800 dark:text-slate-100' : 'text-slate-300 dark:text-slate-600'
        }`}>
          {hasValue ? value : '—'.repeat(Math.min(algo.bits / 4, 40)) + (algo.bits / 4 > 40 ? '…' : '')}
        </code>
        {hasValue && (
          <button onClick={onCopy}
            className="shrink-0 p-1.5 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            title="Copy hash">
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>
        )}
      </div>
    </div>
  )
}

/* ── Icons ──────────────────────────────────────────────────────────────── */

const svgIcon = (d: string, size = 16) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)

const UploadIcon   = () => svgIcon('M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5', 32)
const FileDocIcon  = () => svgIcon('M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z', 32)
const CopyIcon     = () => svgIcon('M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75')
const CheckIcon    = () => svgIcon('M4.5 12.75l6 6 9-13.5')

function SpinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width={14} height={14} fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
