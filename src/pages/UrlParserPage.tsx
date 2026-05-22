import { useState } from 'react'
import UrlParserToolbar from '../components/UrlParserToolbar'
import { useUrlParser } from '../hooks/useUrlParser'
import type { ParsedUrl } from '../hooks/useUrlParser'

interface Props { onHome: () => void }

const SAMPLE_URL = 'https://user:pass@api.example.com:8080/v2/search?q=hello&page=2#results'

function useCopy() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text).catch(() => {})
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }
  return { copiedKey, copy }
}

const icon = (d: string) => (
  <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')

function CopyBtn({ value, copyKey, copiedKey, onCopy }: {
  value: string
  copyKey: string
  copiedKey: string | null
  onCopy: (v: string, k: string) => void
}) {
  const copied = copiedKey === copyKey
  return (
    <button
      onClick={() => onCopy(value, copyKey)}
      className={`shrink-0 flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors ${
        copied
          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
      }`}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  )
}

function ComponentRow({ label, value, rowKey, copiedKey, onCopy, missing }: {
  label: string
  value: string
  rowKey: string
  copiedKey: string | null
  onCopy: (v: string, k: string) => void
  missing?: boolean
}) {
  if (missing && !value) return null
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0">
      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 w-24 shrink-0">{label}</span>
      <span className={`flex-1 text-sm font-mono break-all ${value ? 'text-slate-700 dark:text-slate-200' : 'text-slate-300 dark:text-slate-600 italic'}`}>
        {value || 'none'}
      </span>
      {value && <CopyBtn value={value} copyKey={rowKey} copiedKey={copiedKey} onCopy={onCopy} />}
    </div>
  )
}

function UrlBreakdown({ parsed }: { parsed: ParsedUrl }) {
  const { protocol, username, password, host, pathname, search, hash } = parsed
  return (
    <div className="bg-slate-900 rounded-xl p-4 overflow-x-auto">
      <code className="text-sm font-mono leading-loose whitespace-pre-wrap break-all">
        {protocol && (
          <span className="text-violet-400">{protocol}://</span>
        )}
        {username && (
          <>
            <span className="text-rose-300">{username}</span>
            {password && <span className="text-rose-300/70">:{password}</span>}
            <span className="text-white/30">@</span>
          </>
        )}
        {host && (
          <span className="text-indigo-300">{host}</span>
        )}
        {pathname && pathname !== '/' && (
          <span className="text-emerald-300">{pathname}</span>
        )}
        {pathname === '/' && (
          <span className="text-emerald-300/40">/</span>
        )}
        {search && (
          <span className="text-amber-300">{search}</span>
        )}
        {hash && (
          <span className="text-rose-400">#{hash}</span>
        )}
      </code>
      {/* Color legend */}
      <div className="flex flex-wrap gap-3 mt-3 pt-3 border-t border-white/10">
        {[
          { color: 'text-violet-400', label: 'Protocol' },
          { color: 'text-indigo-300', label: 'Host' },
          { color: 'text-emerald-300', label: 'Path' },
          { color: 'text-amber-300', label: 'Query' },
          { color: 'text-rose-400', label: 'Hash' },
          ...(username ? [{ color: 'text-rose-300', label: 'Auth' }] : []),
        ].map(item => (
          <span key={item.label} className="flex items-center gap-1.5 text-[10px]">
            <span className={`w-2 h-2 rounded-full bg-current ${item.color}`} />
            <span className="text-white/40">{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function UrlParserPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const { input, setInput, parsed, error } = useUrlParser()
  const { copiedKey, copy } = useCopy()

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div
        className="flex flex-col min-h-screen md:h-screen"
        style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}
      >
        <UrlParserToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={() => setInput('')}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-3xl mx-auto space-y-5">

            {/* URL Input */}
            <div>
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder={SAMPLE_URL}
                spellCheck={false}
                className="w-full font-mono text-sm px-4 py-3 rounded-xl border-2 border-slate-700 bg-slate-800 text-slate-100 focus:outline-none focus:border-sky-500 transition-colors placeholder:text-slate-600"
              />
            </div>

            {/* Error */}
            {error && input.trim() !== '' && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-sm">
                <svg width={16} height={16} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
                </svg>
                {error}
              </div>
            )}

            {/* Parsed results */}
            {parsed && (
              <>
                {/* Visual URL breakdown */}
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-1">
                    Visual Breakdown
                  </p>
                  <UrlBreakdown parsed={parsed} />
                </div>

                {/* Components table */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                    Components
                  </p>
                  <ComponentRow label="Protocol" value={parsed.protocol} rowKey="protocol" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Host" value={parsed.host} rowKey="host" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Hostname" value={parsed.hostname} rowKey="hostname" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Port" value={parsed.port} rowKey="port" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Origin" value={parsed.origin} rowKey="origin" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Pathname" value={parsed.pathname} rowKey="pathname" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Search" value={parsed.search} rowKey="search" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Hash" value={parsed.hash} rowKey="hash" copiedKey={copiedKey} onCopy={copy} />
                  <ComponentRow label="Username" value={parsed.username} rowKey="username" copiedKey={copiedKey} onCopy={copy} missing />
                  <ComponentRow label="Password" value={parsed.password} rowKey="password" copiedKey={copiedKey} onCopy={copy} missing />
                </div>

                {/* Query Parameters */}
                {parsed.params.length > 0 && (
                  <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                      Query Parameters ({parsed.params.length})
                    </p>
                    <div className="space-y-0">
                      {parsed.params.map((p, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 py-2.5 border-b border-slate-100 dark:border-slate-700 last:border-0"
                        >
                          <span className="text-xs font-semibold font-mono text-amber-600 dark:text-amber-400 w-1/3 shrink-0 truncate">
                            {p.key}
                          </span>
                          <span className="flex-1 text-sm font-mono text-slate-700 dark:text-slate-200 break-all">
                            {p.value || <span className="text-slate-300 dark:text-slate-600 italic">empty</span>}
                          </span>
                          <CopyBtn
                            value={p.value}
                            copyKey={`param-${i}`}
                            copiedKey={copiedKey}
                            onCopy={copy}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Empty state */}
            {input.trim() === '' && (
              <div className="text-center py-12 text-slate-500 dark:text-slate-600">
                <svg className="w-12 h-12 mx-auto mb-3 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
                </svg>
                <p className="text-sm">Paste or type a URL above</p>
                <button
                  onClick={() => setInput(SAMPLE_URL)}
                  className="mt-3 text-xs text-sky-400 hover:text-sky-300 underline underline-offset-2"
                >
                  Load sample URL
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}
