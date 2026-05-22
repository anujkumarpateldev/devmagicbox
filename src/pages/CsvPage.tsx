import { useState, useRef, useCallback } from 'react'
import { useCsv, fmtSize, type Delimiter, type OutputMode } from '../hooks/useCsv'
import CsvToolbar from '../components/CsvToolbar'

interface Props { onHome: () => void }

const DELIMITERS: Array<{ value: Delimiter; label: string }> = [
  { value: 'auto', label: 'Auto' },
  { value: ',',    label: ','    },
  { value: ';',    label: ';'    },
  { value: '\t',   label: 'Tab'  },
  { value: '|',    label: '|'    },
]

const OUTPUT_MODES: Array<{ value: OutputMode; label: string }> = [
  { value: 'json-objects', label: 'JSON Objects' },
  { value: 'json-arrays',  label: 'JSON Arrays'  },
  { value: 'xml',          label: 'XML'           },
]

export default function CsvPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copied, setCopied] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const {
    input, setInput, delimiter, setDelimiter,
    hasHeader, setHasHeader, outputMode, setOutputMode,
    pretty, setPretty, rootEl, setRootEl, rowEl, setRowEl,
    parsed, output, clear, loadSample, download,
  } = useCsv()

  const copy = () => {
    if (!output) return
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const readFile = useCallback((f: File) => {
    const reader = new FileReader()
    reader.onload = e => setInput(String(e.target?.result ?? ''))
    reader.readAsText(f)
  }, [setInput])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const f = e.dataTransfer.files[0]
    if (f) readFile(f)
  }, [readFile])

  const inputBytes = new TextEncoder().encode(input).length
  const outputBytes = new TextEncoder().encode(output).length

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <CsvToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={clear}
          onLoadSample={loadSample}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">
          {/* ── Left panel: CSV input ── */}
          <div className="w-full md:w-96 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900">
            <div
              className="flex-1 flex flex-col p-4 gap-3 min-h-0"
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">CSV Input</span>
                <button onClick={() => fileRef.current?.click()}
                  className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline font-medium">
                  Load file…
                </button>
                <input ref={fileRef} type="file" accept=".csv,.tsv,.txt" className="hidden"
                  onChange={e => { const f = e.target.files?.[0]; if (f) readFile(f) }} />
              </div>

              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={'name,age,role\nAlice,32,admin\nBob,28,dev'}
                spellCheck={false}
                className="flex-1 min-h-0 resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2.5 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/30 placeholder:text-slate-400 placeholder:font-sans"
              />

              {/* Input stats */}
              {input && (
                <div className="flex gap-3 text-[10px] text-slate-400 font-mono">
                  {parsed.rowCount > 0
                    ? <><span>{parsed.rowCount} rows</span><span>{parsed.colCount} cols</span></>
                    : <span>No data rows</span>
                  }
                  <span className="ml-auto">{fmtSize(inputBytes)}</span>
                  {parsed.detectedDelimiter && delimiter === 'auto' && (
                    <span className="text-emerald-500">
                      detected: {parsed.detectedDelimiter === '\t' ? 'Tab' : parsed.detectedDelimiter}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Options panel */}
            <div className="border-t border-slate-100 dark:border-slate-800 px-4 py-3 flex flex-col gap-3 shrink-0">
              {/* Delimiter */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Delimiter</label>
                <div className="flex gap-1">
                  {DELIMITERS.map(d => (
                    <button key={String(d.value)} onClick={() => setDelimiter(d.value)}
                      className={`flex-1 py-1 text-xs font-semibold rounded transition-colors ${
                        delimiter === d.value
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}>
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Header toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input type="checkbox" checked={hasHeader} onChange={e => setHasHeader(e.target.checked)}
                  className="w-3.5 h-3.5 accent-emerald-500 rounded" />
                <span className="text-xs text-slate-600 dark:text-slate-300 font-medium">First row is header</span>
              </label>
            </div>
          </div>

          {/* ── Right panel: output ── */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Output toolbar */}
            <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 shrink-0 flex-wrap gap-y-2">
              {/* Mode tabs */}
              {OUTPUT_MODES.map(m => (
                <button key={m.value} onClick={() => setOutputMode(m.value)}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                    outputMode === m.value
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}>
                  {m.label}
                </button>
              ))}

              <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

              {/* Pretty / Compact toggle */}
              <button onClick={() => setPretty(p => !p)}
                className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                  pretty
                    ? 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                }`}>
                {pretty ? 'Pretty' : 'Compact'}
              </button>

              {/* XML element names */}
              {outputMode === 'xml' && (
                <>
                  <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
                  <span className="text-[10px] text-slate-400 font-medium">Root:</span>
                  <input value={rootEl} onChange={e => setRootEl(e.target.value)}
                    className="w-20 px-2 py-0.5 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50" />
                  <span className="text-[10px] text-slate-400 font-medium">Row:</span>
                  <input value={rowEl} onChange={e => setRowEl(e.target.value)}
                    className="w-20 px-2 py-0.5 text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50" />
                </>
              )}

              <div className="flex-1" />

              <button onClick={copy} disabled={!output}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-40">
                {copied ? <CheckIcon /> : <CopyIcon />} {copied ? 'Copied!' : 'Copy'}
              </button>

              <button onClick={download} disabled={!output}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-emerald-500 text-white hover:bg-emerald-600 transition-colors disabled:opacity-40">
                <DownloadIcon /> .{outputMode === 'xml' ? 'xml' : 'json'}
              </button>
            </div>

            {/* Output area */}
            <div className="flex-1 overflow-hidden p-4">
              {output ? (
                <textarea
                  readOnly
                  value={output}
                  spellCheck={false}
                  className="w-full h-full resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2.5 font-mono leading-relaxed focus:outline-none"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
                  <TableIcon />
                  <div>
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Paste CSV on the left</p>
                    <p className="text-xs text-slate-400 mt-1">or click <strong>Sample</strong> to load demo data</p>
                  </div>
                  <div className="flex gap-2 mt-1">
                    {OUTPUT_MODES.map(m => (
                      <span key={m.value} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                        {m.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Status bar */}
            {output && (
              <div className="flex items-center gap-4 px-4 py-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 font-mono shrink-0">
                <span>{parsed.rowCount} rows · {parsed.colCount} cols</span>
                <span>{output.split('\n').length} lines</span>
                <span>{fmtSize(outputBytes)}</span>
                <span className="text-emerald-500 ml-auto">
                  {outputMode === 'xml' ? 'XML' : outputMode === 'json-objects' ? 'JSON Objects' : 'JSON Arrays'}
                  {pretty ? ' · pretty' : ' · compact'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Icons ──────────────────────────────────────────────────────────────── */

const svgIcon = (d: string | string[], size = 16) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    {(Array.isArray(d) ? d : [d]).map((path, i) => (
      <path key={i} strokeLinecap="round" strokeLinejoin="round" d={path} />
    ))}
  </svg>
)

const CopyIcon     = () => svgIcon('M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75')
const CheckIcon    = () => svgIcon('M4.5 12.75l6 6 9-13.5')
const DownloadIcon = () => svgIcon('M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3')

function TableIcon() {
  return (
    <svg width={48} height={48} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.2} className="text-slate-300 dark:text-slate-600">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-3.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-1.5A1.125 1.125 0 0118 18.375M20.625 4.5H3.375m17.25 0c.621 0 1.125.504 1.125 1.125M20.625 4.5h-1.5C18.504 4.5 18 5.004 18 5.625m3.75 0v1.5c0 .621-.504 1.125-1.125 1.125M3.375 4.5c-.621 0-1.125.504-1.125 1.125M3.375 4.5h1.5C5.496 4.5 6 5.004 6 5.625m-3.75 0v1.5c0 .621.504 1.125 1.125 1.125m0 0h1.5m-1.5 0c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125m1.5-3.75C5.496 8.25 6 8.754 6 9.375v1.5m0-5.25v5.25m0-5.25C6 5.004 6.504 4.5 7.125 4.5h9.75c.621 0 1.125.504 1.125 1.125m1.125 2.625h1.5m-1.5 0A1.125 1.125 0 0118 9.375v1.5m1.5-3.75C20.496 8.25 21 8.754 21 9.375v1.5m0 0v1.5c0 .621-.504 1.125-1.125 1.125M21 10.875c0 .621-.504 1.125-1.125 1.125m0 0h-1.5M7.125 12h9.75m0 0h1.5m-10.5 0c.621 0 1.125.504 1.125 1.125v1.5c0 .621-.504 1.125-1.125 1.125m0-3.75c0 .621-.504 1.125-1.125 1.125M7.125 12H5.625m1.5 0c-.621 0-1.125.504-1.125 1.125v1.5m0 0c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125m-12 0v-1.5m12 1.5v-1.5m0 0c0-.621-.504-1.125-1.125-1.125" />
    </svg>
  )
}
