import { useState, useCallback } from 'react'
import UuidToolbar from '../components/UuidToolbar'
import {
  generateBatch, exportUuids, formatUuid, NIL, MAX,
  type UuidVersion, type CaseMode, type BraceMode, type ExportFmt, type UuidOptions,
} from '../hooks/useUuid'

/* ─── Constants ──────────────────────────────────────────────────────────── */

const COUNT_PRESETS = [1, 5, 10, 25, 50, 100]

const VERSIONS: { value: UuidVersion; label: string; sub: string }[] = [
  { value: 'v4', label: 'v4 — Random',        sub: 'Fully random (RFC 9562)' },
  { value: 'v7', label: 'v7 — Time-ordered',  sub: 'MS timestamp prefix, random suffix' },
  { value: 'v1', label: 'v1 — Time-based',    sub: '100ns clock + randomised node' },
  { value: 'nil', label: 'Nil UUID',           sub: '00000000-0000-0000-0000-000000000000' },
]

const EXPORT_FMTS: { value: ExportFmt; label: string }[] = [
  { value: 'plain',      label: 'Plain (one per line)' },
  { value: 'csv',        label: 'Comma-separated' },
  { value: 'json-array', label: 'JSON array' },
  { value: 'js-array',   label: 'JS const array' },
  { value: 'sql',        label: 'SQL VALUES rows' },
]

const DEFAULT_OPTS: UuidOptions = {
  version:   'v4',
  count:     10,
  caseMode:  'lower',
  hyphens:   true,
  braces:    'none',
  exportFmt: 'plain',
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

interface Props { onHome: () => void }

export default function UuidPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [opts, setOpts] = useState<UuidOptions>(DEFAULT_OPTS)
  const [uuids, setUuids] = useState<string[]>(() => generateBatch(DEFAULT_OPTS))
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)
  const [customCount, setCustomCount] = useState('')

  const set = <K extends keyof UuidOptions>(key: K, value: UuidOptions[K]) =>
    setOpts(prev => ({ ...prev, [key]: value }))

  const generate = useCallback((overrides?: Partial<UuidOptions>) => {
    const merged = { ...opts, ...overrides }
    setOpts(merged)
    setUuids(generateBatch(merged))
    setCopiedIdx(null)
  }, [opts])

  const copyOne = async (uuid: string, idx: number) => {
    await navigator.clipboard.writeText(uuid).catch(() => {})
    setCopiedIdx(idx)
    setTimeout(() => setCopiedIdx(null), 1500)
  }

  const copyAll = async () => {
    const text = exportUuids(uuids, opts.exportFmt)
    await navigator.clipboard.writeText(text).catch(() => {})
    setCopiedAll(true)
    setTimeout(() => setCopiedAll(false), 1800)
  }

  const download = () => {
    const text = exportUuids(uuids, opts.exportFmt)
    const ext = opts.exportFmt === 'json-array' ? '.json'
              : opts.exportFmt === 'js-array'   ? '.js'
              : opts.exportFmt === 'sql'         ? '.sql'
              : '.txt'
    const blob = new Blob([text], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `uuids${ext}`; a.click()
    URL.revokeObjectURL(url)
  }

  // Live reformat without regenerating (when only display options change)
  const reformat = (key: 'caseMode' | 'hyphens' | 'braces', value: unknown) => {
    const newOpts = { ...opts, [key]: value } as UuidOptions
    setOpts(newOpts)
    // Re-apply format to existing raw values by reformatting from lowercase-hyphenated base
    // Since we don't store raws, we just regenerate (fast for display-only changes)
    setUuids(generateBatch(newOpts))
  }

  const specialUuid = (raw: string) =>
    formatUuid(raw, { caseMode: opts.caseMode, hyphens: opts.hyphens, braces: opts.braces })

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <UuidToolbar
          darkMode={darkMode}
          count={opts.version === 'nil' ? 1 : opts.count}
          hasUuids={uuids.length > 0}
          onHome={onHome}
          onGenerate={() => generate()}
          onCopyAll={copyAll}
          onDownload={download}
          onToggleDark={() => setDarkMode(d => !d)}
          justCopied={copiedAll}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* ── Left: Options ──────────────────────────────── */}
          <div className="w-full md:w-72 md:shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-y-auto">

            {/* Version */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Version</p>
              <div className="space-y-1.5">
                {VERSIONS.map(v => (
                  <button key={v.value} onClick={() => generate({ version: v.value })}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors ${
                      opts.version === v.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40'
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}>
                    <div className={`text-xs font-semibold ${opts.version === v.value ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}`}>
                      {v.label}
                    </div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-tight">{v.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            {opts.version !== 'nil' && (
              <div className="p-5 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Quantity</p>
                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {COUNT_PRESETS.map(n => (
                    <button key={n} onClick={() => generate({ count: n })}
                      className={`py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        opts.count === n
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}>
                      {n}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="number" min={1} max={500}
                    value={customCount}
                    onChange={e => setCustomCount(e.target.value)}
                    placeholder="Custom…"
                    className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:font-sans"
                  />
                  <button
                    onClick={() => {
                      const n = Math.max(1, Math.min(500, parseInt(customCount) || 1))
                      setCustomCount('')
                      generate({ count: n })
                    }}
                    className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors border border-indigo-200 dark:border-indigo-700">
                    Go
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1.5">Max 500 per batch</p>
              </div>
            )}

            {/* Format */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Format</p>

              {/* Case */}
              <div className="mb-3">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Case</p>
                <div className="flex gap-1.5">
                  {([['lower', 'lowercase'], ['upper', 'UPPERCASE']] as [CaseMode, string][]).map(([v, label]) => (
                    <button key={v} onClick={() => reformat('caseMode', v)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                        opts.caseMode === v
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hyphens */}
              <div className="mb-3">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Hyphens</p>
                <div className="flex gap-1.5">
                  {([true, false] as const).map(v => (
                    <button key={String(v)} onClick={() => reformat('hyphens', v)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        opts.hyphens === v
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}>
                      {v ? 'With (8-4-4-4-12)' : 'Without'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Braces */}
              <div>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1.5">Wrapping</p>
                <div className="flex gap-1.5">
                  {([['none', 'None'], ['curly', '{…}'], ['parens', '(…)']] as [BraceMode, string][]).map(([v, label]) => (
                    <button key={v} onClick={() => reformat('braces', v)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        opts.braces === v
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                      }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Export format */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Export Format</p>
              <div className="space-y-1">
                {EXPORT_FMTS.map(f => (
                  <button key={f.value} onClick={() => set('exportFmt', f.value)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors ${
                      opts.exportFmt === f.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-semibold'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Special UUIDs */}
            <div className="p-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Special UUIDs</p>
              <div className="space-y-2">
                {[
                  { label: 'Nil (all zeros)', raw: NIL },
                  { label: 'Max (all ones)',  raw: MAX },
                ].map(({ label, raw }) => {
                  const formatted = specialUuid(raw)
                  return (
                    <button key={raw} onClick={() => navigator.clipboard.writeText(formatted).catch(() => {})}
                      title="Click to copy"
                      className="w-full text-left px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 transition-colors group">
                      <div className="text-[10px] text-slate-400 dark:text-slate-500 mb-1">{label}</div>
                      <div className="text-[10px] font-mono text-slate-600 dark:text-slate-400 break-all">{formatted}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* ── Right: UUID list ────────────────────────────── */}
          <div className="flex-1 flex flex-col overflow-hidden bg-slate-50 dark:bg-slate-800">

            {/* Header bar */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shrink-0">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {uuids.length} UUID{uuids.length !== 1 ? 's' : ''}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                · {opts.version.toUpperCase()} · {opts.caseMode} · {opts.hyphens ? 'hyphens' : 'no hyphens'}
                {opts.braces !== 'none' ? ` · ${opts.braces} braces` : ''}
              </span>
              <div className="flex-1" />
              <button onClick={() => generate()}
                className="flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 font-medium transition-colors">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Regenerate
              </button>
            </div>

            {/* UUID rows */}
            <div className="flex-1 overflow-y-auto">
              <div className="px-5 py-3 space-y-1">
                {uuids.map((uuid, i) => (
                  <UuidRow
                    key={i}
                    index={i}
                    uuid={uuid}
                    copied={copiedIdx === i}
                    onCopy={() => copyOne(uuid, i)}
                  />
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── UUID row ───────────────────────────────────────────────────────────── */

function UuidRow({ index, uuid, copied, onCopy }: {
  index: number
  uuid: string
  copied: boolean
  onCopy: () => void
}) {
  return (
    <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg group transition-colors ${
      copied
        ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700'
        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
    }`}>
      <span className="text-[10px] text-slate-300 dark:text-slate-600 font-mono w-6 text-right shrink-0 select-none">
        {index + 1}
      </span>
      <span className={`flex-1 font-mono text-sm tracking-wide select-all ${
        copied ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-200'
      }`}>
        {copied ? 'Copied!' : uuid}
      </span>
      <button
        onClick={onCopy}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
        title="Copy">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      </button>
    </div>
  )
}
