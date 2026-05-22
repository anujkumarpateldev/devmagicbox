import { useRef, useState } from 'react'
import UserMenu from './UserMenu'
import AuthModal from './AuthModal'

interface Props {
  filename: string
  isValid: boolean
  darkMode: boolean
  onHome: () => void
  onFileSelect: (file: File) => void
  onDownload: () => void
  onFormat: () => void
  onMinify: () => void
  onToggleDark: () => void
}

export default function JsonToolbar({
  filename, isValid, darkMode, onHome,
  onFileSelect, onDownload, onFormat, onMinify, onToggleDark,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [copied, setCopied] = useState(false)
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFileSelect(file)
    e.target.value = ''
  }

  const handleCopy = async () => {
    try {
      const el = document.querySelector('.hljs.language-json')
      await navigator.clipboard.writeText(el?.textContent ?? '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch { /* clipboard denied */ }
  }

  return (
    <>
      {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}
      <header className="flex items-center gap-3 px-4 py-2 border-b border-white/10 select-none no-print shrink-0" style={{ background: 'rgba(26,37,53,0.97)' }}>
        {/* Logo */}
        <span
          onClick={onHome}
          className="flex items-baseline gap-1.5 shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <span className="text-[9px] font-semibold tracking-[0.18em] text-white/50 uppercase">DEV</span>
          <span className="text-sm font-bold text-white tracking-tight">Magic Box</span>
        </span>

        {/* Tool badge */}
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 shrink-0">
          JSON
        </span>

        {/* Filename */}
        <span className="text-sm text-slate-500 dark:text-slate-400 truncate max-w-xs">{filename}</span>

        <div className="flex-1" />

        {/* Actions */}
        <button onClick={onFormat} disabled={!isValid}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <FormatIcon /> <span className="hidden sm:inline">Format</span>
        </button>

        <button onClick={onMinify} disabled={!isValid}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <MinifyIcon /> <span className="hidden sm:inline">Minify</span>
        </button>

        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

        <button onClick={() => inputRef.current?.click()}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <UploadIcon /> <span className="hidden sm:inline">Upload</span>
        </button>
        <input ref={inputRef} type="file" accept=".json,application/json,text/plain" className="hidden" onChange={handleChange} />

        <button onClick={onDownload} disabled={!isValid}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <DownloadIcon /> <span className="hidden sm:inline">Download</span>
        </button>

        <button onClick={handleCopy} disabled={!isValid}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          style={{ color: copied ? '#22c55e' : undefined }}
          title="Copy formatted JSON">
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
        </button>

        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

        <button onClick={onToggleDark}
          className="p-1.5 rounded-md text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={darkMode ? 'Light mode' : 'Dark mode'}>
          {darkMode ? <SunIcon /> : <MoonIcon />}
        </button>

        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />
        <UserMenu onOpenAuth={(tab) => setAuthTab(tab ?? 'login')} />
      </header>
    </>
  )
}

/* â”€â”€ Icons â”€â”€ */
const icon = (d: string, w = 16) => (
  <svg width={w} height={w} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)

const FormatIcon  = () => icon('M4 6h16M4 12h8m-8 6h16')
const MinifyIcon  = () => icon('M4 6h16M4 10h16M4 14h16M4 18h16')
const UploadIcon  = () => icon('M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12')
const DownloadIcon = () => icon('M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4')
const CopyIcon    = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon   = () => icon('M5 13l4 4L19 7')
const MoonIcon    = () => icon('M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z')
const SunIcon     = () => icon('M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z')

