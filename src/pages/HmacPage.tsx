import { useState, useRef, useCallback } from 'react'
import { useHmac, ALGORITHMS, fmtOutput, type AlgoMeta, type HmacResults, type KeyEncoding, type OutputFormat } from '../hooks/useHmac'
import HmacToolbar from '../components/HmacToolbar'

interface Props { onHome: () => void }

const KEY_ENCODINGS: Array<{ value: KeyEncoding; label: string }> = [
  { value: 'text',   label: 'Text'   },
  { value: 'hex',    label: 'Hex'    },
  { value: 'base64', label: 'Base64' },
]

const OUTPUT_FORMATS: Array<{ value: OutputFormat; label: string }> = [
  { value: 'hex',       label: 'hex'       },
  { value: 'HEX',       label: 'HEX'       },
  { value: 'base64',    label: 'Base64'    },
  { value: 'base64url', label: 'Base64URL' },
]

const ALGO_STYLES: Record<string, { bg: string; border: string; badge: string }> = {
  md5:    { bg: 'bg-red-50 dark:bg-red-900/10',      border: 'border-red-200 dark:border-red-800/50',      badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'          },
  sha1:   { bg: 'bg-orange-50 dark:bg-orange-900/10',border: 'border-orange-200 dark:border-orange-800/50',badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'},
  sha256: { bg: 'bg-white dark:bg-slate-800/50',     border: 'border-slate-200 dark:border-slate-700',     badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'},
  sha384: { bg: 'bg-white dark:bg-slate-800/50',     border: 'border-slate-200 dark:border-slate-700',     badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'},
  sha512: { bg: 'bg-white dark:bg-slate-800/50',     border: 'border-slate-200 dark:border-slate-700',     badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400'},
}

export default function HmacPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const {
    msgMode, setMsgMode, text, setText,
    file, loadFile, keyRaw, setKeyRaw,
    keyEncoding, setKeyEncoding, outputFormat, setOutputFormat,
    results, loading, keyInfo, clear, loadSample,
  } = useHmac()

  const copy = (val: string, key: string) => {
    navigator.clipboard.writeText(val)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) loadFile(f)
  }, [loadFile])

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) loadFile(f)
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <HmacToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={clear}
          onLoadSample={loadSample}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">
          {/* ── Left panel ── */}
          <div className="w-full md:w-96 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">
            {/* Message mode tabs */}
            <div className="flex border-b border-slate-100 dark:border-slate-800 shrink-0">
              {(['text', 'file'] as const).map(m => (
                <button key={m} onClick={() => setMsgMode(m)}
                  className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                    msgMode === m
                      ? 'text-violet-600 dark:text-violet-400 border-b-2 border-violet-500'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}>
                  {m === 'text' ? 'Message' : 'File / Drop'}
                </button>
              ))}
            </div>

            <div className="flex flex-col flex-1 p-4 gap-4 min-h-0">
              {/* Message input */}
              {msgMode === 'text' ? (
                <textarea
                  value={text}
                  onChange={e => setText(e.target.value)}
                  placeholder={'{"event":"webhook","data":{}}'}
                  spellCheck={false}
                  className="flex-1 min-h-32 resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2.5 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-violet-500/30 placeholder:text-slate-400 placeholder:font-sans"
                />
              ) : (
                <div
                  onDragOver={e => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileRef.current?.click()}
                  className="flex-1 min-h-32 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-900/10 transition-colors">
                  {file ? (
                    <>
                      <FileIcon />
                      <div className="text-center">
                        <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">{file.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{fmtBytes(file.size)}</div>
                      </div>
                      <span className="text-xs text-violet-500">Click to replace</span>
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

              {/* Key section */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Secret Key</label>
                  {keyInfo && (
                    'error' in keyInfo
                      ? <span className="text-[10px] text-red-500 font-medium">{keyInfo.error}</span>
                      : <span className="text-[10px] text-slate-400 font-mono">{keyInfo.bytes} bytes</span>
                  )}
                </div>
                <textarea
                  value={keyRaw}
                  onChange={e => setKeyRaw(e.target.value)}
                  placeholder={keyEncoding === 'hex' ? 'deadbeef...' : keyEncoding === 'base64' ? 'c2VjcmV0...' : 'your-secret-key'}
                  spellCheck={false}
                  rows={3}
                  className={`resize-none rounded-lg border text-xs px-3 py-2.5 font-mono leading-relaxed focus:outline-none focus:ring-2 transition-colors ${
                    keyInfo && 'error' in keyInfo
                      ? 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/10 focus:ring-red-500/30 text-slate-800 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:ring-violet-500/30'
                  } placeholder:text-slate-400 placeholder:font-sans`}
                />
                {/* Key encoding */}
                <div className="flex gap-1">
                  {KEY_ENCODINGS.map(enc => (
                    <button key={enc.value} onClick={() => setKeyEncoding(enc.value)}
                      className={`flex-1 py-1 text-xs font-semibold rounded transition-colors ${
                        keyEncoding === enc.value
                          ? 'bg-violet-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}>
                      {enc.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Right panel ── */}
          <div className="flex-1 overflow-y-auto">
            {/* Output format bar */}
            <div className="sticky top-0 z-10 flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mr-1">Output</span>
              {OUTPUT_FORMATS.map(fmt => (
                <button key={fmt.value} onClick={() => setOutputFormat(fmt.value)}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                    outputFormat === fmt.value
                      ? 'bg-violet-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}>
                  {fmt.label}
                </button>
              ))}
              {loading && (
                <div className="ml-2 flex items-center gap-1.5 text-xs text-slate-400">
                  <SpinIcon className="animate-spin" /> Computing…
                </div>
              )}
            </div>

            <div className="p-6 flex flex-col gap-4 max-w-3xl mx-auto">
              {ALGORITHMS.map(algo => {
                const raw = results[algo.key as keyof HmacResults]
                const val = raw ? fmtOutput(raw, outputFormat) : ''
                return (
                  <HmacCard
                    key={algo.key}
                    algo={algo}
                    value={val}
                    copied={copied === algo.key}
                    onCopy={() => copy(val, algo.key)}
                  />
                )
              })}

              {/* Usage guide */}
              <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Common Use Cases</span>
                </div>
                <div className="p-4 grid gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <UsageRow algo="HMAC-SHA256" use="GitHub, Stripe, Twilio webhooks — the industry default" />
                  <UsageRow algo="HMAC-SHA512" use="High-security APIs and financial systems" />
                  <UsageRow algo="HMAC-SHA1"   use="Legacy systems (AWS S3 v2 signing) — avoid for new work" />
                  <UsageRow algo="HMAC-MD5"    use="Obsolete — only for legacy protocol compatibility" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── HMAC result card ───────────────────────────────────────────────────── */

function HmacCard({ algo, value, copied, onCopy }: {
  algo: AlgoMeta
  value: string
  copied: boolean
  onCopy: () => void
}) {
  const s = ALGO_STYLES[algo.key] ?? ALGO_STYLES.sha256
  const hasValue = !!value

  return (
    <div className={`rounded-xl border p-4 transition-all ${s.bg} ${s.border}`}>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className={`text-xs font-bold px-2 py-0.5 rounded font-mono ${s.badge}`}>{algo.label}</span>
        <span className="text-xs text-slate-400 dark:text-slate-500">{algo.bits}-bit output</span>
        {algo.deprecated
          ? <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/50">Deprecated</span>
          : <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50">Recommended</span>
        }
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
            title="Copy">
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>
        )}
      </div>
    </div>
  )
}

function UsageRow({ algo, use }: { algo: string; use: string }) {
  return (
    <div className="flex gap-2">
      <span className="font-mono font-semibold text-violet-600 dark:text-violet-400 shrink-0 w-28">{algo}</span>
      <span className="text-slate-500 dark:text-slate-400">{use}</span>
    </div>
  )
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

/* ── Icons ──────────────────────────────────────────────────────────────── */

const si = (d: string, size = 16) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const UploadIcon = () => si('M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5', 32)
const FileIcon   = () => si('M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z', 32)
const CopyIcon   = () => si('M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75')
const CheckIcon  = () => si('M4.5 12.75l6 6 9-13.5')

function SpinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width={14} height={14} fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
