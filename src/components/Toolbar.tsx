import { useRef, useState } from 'react'
import UserMenu from './UserMenu'
import AuthModal from './AuthModal'

interface Props {
  filename: string
  wordCount: number
  charCount: number
  darkMode: boolean
  onFileSelect: (file: File) => void
  onDownload: () => void
  onToggleDark: () => void
  onHome?: () => void
}

export default function Toolbar({
  filename,
  wordCount,
  charCount,
  darkMode,
  onFileSelect,
  onDownload,
  onToggleDark,
  onHome,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFileSelect(file)
    e.target.value = ''
  }

  return (
    <>
    {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}
    <header className="flex items-center gap-3 px-4 py-2 border-b border-white/10 select-none no-print shrink-0" style={{ background: 'rgba(26,37,53,0.97)' }}>
      {/* Logo / Home */}
      <span
        onClick={onHome}
        className="flex items-baseline gap-1.5 shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        title="Back to Home"
      >
        <span className="text-[9px] font-semibold tracking-[0.18em] text-white/50 uppercase">DEV</span>
        <span className="text-sm font-bold text-white tracking-tight">Magic Box</span>
      </span>

      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/25 shrink-0">
        MD
      </span>

      {/* Filename */}
      <span className="text-sm text-white/50 truncate max-w-xs">
        {filename}
      </span>

      <div className="flex-1" />

      {/* Stats */}
      <span className="text-xs text-white/40 hidden sm:block">
        {wordCount} words · {charCount} chars
      </span>

      {/* Upload */}
      <button
        onClick={() => inputRef.current?.click()}
        className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-600/90 text-white hover:bg-indigo-600 transition-colors"
      >
        <UploadIcon /> <span className="hidden sm:inline">Upload</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".md,text/markdown,text/plain"
        className="hidden"
        onChange={handleChange}
      />

      {/* Download */}
      <button
        onClick={onDownload}
        className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-white/10 text-white/80 hover:bg-white/20 transition-colors"
      >
        <DownloadIcon /> <span className="hidden sm:inline">Download</span>
      </button>

      {/* Print PDF */}
      <button
        onClick={() => window.print()}
        className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-white/10 text-white/80 hover:bg-white/20 transition-colors hidden sm:flex"
        title="Print / Save as PDF"
      >
        <PrintIcon /> Print PDF
      </button>

      {/* Dark mode toggle */}
      <button
        onClick={onToggleDark}
        className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
        title={darkMode ? 'Light mode' : 'Dark mode'}
      >
        {darkMode ? <SunIcon /> : <MoonIcon />}
      </button>

      {/* Divider */}
      <div className="w-px h-4 bg-white/15" />

      {/* User */}
      <UserMenu onOpenAuth={(tab) => setAuthTab(tab ?? 'login')} />
    </header>
    </>
  )
}

function UploadIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
  )
}

function PrintIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
    </svg>
  )
}
