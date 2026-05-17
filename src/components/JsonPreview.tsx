import { useMemo, type RefObject } from 'react'
import hljs from 'highlight.js/lib/core'
import jsonLang from 'highlight.js/lib/languages/json'
import type { JsonError, JsonStats } from '../hooks/useJson'

hljs.registerLanguage('json', jsonLang)

interface Props {
  parsed: unknown
  error: JsonError | null
  isValid: boolean
  stats: JsonStats | null
  raw: string
  scrollRef?: RefObject<HTMLDivElement | null>
  onScroll?: React.UIEventHandler<HTMLDivElement>
}

export default function JsonPreview({ parsed, error, isValid, stats, raw, scrollRef, onScroll }: Props) {
  const highlighted = useMemo(() => {
    if (!isValid || parsed === null || parsed === undefined) return null
    const formatted = JSON.stringify(parsed, null, 2)
    return hljs.highlight(formatted, { language: 'json' }).value
  }, [isValid, parsed])

  return (
    <div className="h-full flex flex-col overflow-hidden preview-pane">
      {/* Label + status */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 no-print">
        <span className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Validator
        </span>
        <div className="flex-1" />
        {raw.trim() === '' ? null : isValid ? (
          <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
            Valid JSON
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/25">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            Invalid
          </span>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900 preview-scroll"
      >
        {raw.trim() === '' ? (
          <EmptyState />
        ) : error ? (
          <ErrorPanel error={error} raw={raw} />
        ) : (
          <ValidPanel highlighted={highlighted} stats={stats} />
        )}
      </div>
    </div>
  )
}

/* ── Panels ─────────────────────────────────────────────── */

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400 dark:text-slate-600">
      <svg className="w-12 h-12 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
      </svg>
      <p className="text-sm">Paste or type JSON on the left</p>
    </div>
  )
}

function ErrorPanel({ error, raw }: { error: JsonError; raw: string }) {
  const locLabel = error.line !== undefined
    ? `Line ${error.line}${error.column !== undefined ? `, column ${error.column}` : ''}`
    : error.position !== undefined ? `Position ${error.position}` : null

  // Extract a snippet around the error position
  const snippet = useMemo(() => {
    if (error.line == null) return null
    const lines = raw.split('\n')
    const start = Math.max(0, error.line - 2)
    const end = Math.min(lines.length, error.line + 1)
    return lines.slice(start, end).map((l, i) => ({ text: l, lineNo: start + i + 1, isError: start + i + 1 === error.line }))
  }, [error, raw])

  return (
    <div className="p-5 flex flex-col gap-4">
      {/* Error card */}
      <div className="rounded-xl border border-red-400/30 bg-red-500/8 dark:bg-red-500/10 p-4 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <span className="font-semibold text-sm text-red-600 dark:text-red-400">Syntax Error</span>
          {locLabel && (
            <span className="ml-auto text-xs font-mono text-red-500/80 dark:text-red-400/70 bg-red-500/10 px-2 py-0.5 rounded">
              {locLabel}
            </span>
          )}
        </div>
        <p className="text-sm text-red-700 dark:text-red-300 font-mono leading-relaxed break-all">
          {error.message}
        </p>
      </div>

      {/* Snippet around the error */}
      {snippet && (
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
          <div className="px-3 py-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
            Near the error
          </div>
          <pre className="text-xs font-mono leading-6 overflow-x-auto" style={{ background: '#0d1117' }}>
            {snippet.map(({ text, lineNo, isError }) => (
              <div
                key={lineNo}
                className={`flex ${isError ? 'bg-red-500/15' : ''}`}
              >
                <span className="select-none w-10 text-right pr-3 shrink-0" style={{ color: isError ? '#f87171' : '#484f58' }}>
                  {lineNo}
                </span>
                <span style={{ color: isError ? '#fca5a5' : '#c9d1d9' }}>{text || ' '}</span>
                {isError && <span className="ml-2 text-red-400 text-[10px] self-center">← here</span>}
              </div>
            ))}
          </pre>
        </div>
      )}
    </div>
  )
}

function ValidPanel({ highlighted, stats }: { highlighted: string | null; stats: JsonStats | null }) {
  return (
    <div className="flex flex-col gap-0">
      {/* Stats bar */}
      {stats && (
        <div className="flex flex-wrap gap-x-5 gap-y-1 px-5 py-3 border-b border-slate-200 dark:border-slate-700/60">
          <Stat label="Type" value={stats.rootType} />
          {(stats.rootType === 'Object' || stats.rootType === 'Array') && (
            <Stat label={stats.rootType === 'Array' ? 'Items' : 'Keys'} value={stats.topLevelCount} />
          )}
          <Stat label="Nodes" value={stats.totalNodes} />
          <Stat label="Depth" value={stats.maxDepth} />
          <Stat label="Size" value={stats.byteSize < 1024 ? `${stats.byteSize} B` : `${(stats.byteSize / 1024).toFixed(1)} KB`} />
        </div>
      )}

      {/* Highlighted JSON */}
      <div className="overflow-x-auto">
        <pre
          className="text-sm leading-6 p-5 m-0 rounded-none bg-transparent"
          style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
        >
          <code
            className="hljs language-json bg-transparent"
            dangerouslySetInnerHTML={{ __html: highlighted ?? '' }}
          />
        </pre>
      </div>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-slate-400 dark:text-slate-500">{label}</span>
      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{value}</span>
    </div>
  )
}
