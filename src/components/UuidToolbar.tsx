import { useState } from 'react'
import UserMenu from './UserMenu'
import AuthModal from './AuthModal'

interface Props {
  darkMode: boolean
  count: number
  hasUuids: boolean
  onHome: () => void
  onGenerate: () => void
  onCopyAll: () => void
  onDownload: () => void
  onToggleDark: () => void
  justCopied: boolean
}

export default function UuidToolbar({ darkMode, count, hasUuids, onHome, onGenerate, onCopyAll, onDownload, onToggleDark, justCopied }: Props) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)

  return (
    <>
      {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}
      <header className="flex items-center gap-3 px-4 py-2 border-b border-white/10 select-none shrink-0" style={{ background: 'rgba(26,37,53,0.97)' }}>
        <span onClick={onHome}
          className="flex items-baseline gap-1.5 shrink-0 cursor-pointer hover:opacity-80 transition-opacity">
          <span className="text-[9px] font-semibold tracking-[0.18em] text-white/50 uppercase">DEV</span>
          <span className="text-sm font-bold text-white tracking-tight">Magic Box</span>
        </span>

        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/25 shrink-0">
          UUID
        </span>

        <div className="flex-1" />

        <button onClick={onGenerate}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-600/90 text-white hover:bg-indigo-600 transition-colors">
          <RefreshIcon /> <span className="hidden sm:inline">Generate{count > 1 ? ` ${count}` : ''}</span>
        </button>

        <div className="w-px h-4 bg-white/15" />

        <button onClick={onCopyAll} disabled={!hasUuids}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          style={{ color: justCopied ? '#22c55e' : undefined }}>
          {justCopied ? <CheckIcon /> : <CopyIcon />}
          <span className="hidden sm:inline">{justCopied ? 'Copied!' : 'Copy All'}</span>
        </button>

        <button onClick={onDownload} disabled={!hasUuids}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-white/10 text-white/80 hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <DownloadIcon /> <span className="hidden sm:inline">Export</span>
        </button>

        <div className="w-px h-4 bg-white/15" />

        <button onClick={onToggleDark}
          className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          title={darkMode ? 'Light mode' : 'Dark mode'}>
          {darkMode ? <SunIcon /> : <MoonIcon />}
        </button>

        <div className="w-px h-4 bg-white/15" />
        <UserMenu onOpenAuth={(tab) => setAuthTab(tab ?? 'login')} />
      </header>
    </>
  )
}

const icon = (d: string) => (
  <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)

const RefreshIcon  = () => icon('M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15')
const CopyIcon     = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon    = () => icon('M5 13l4 4L19 7')
const DownloadIcon = () => icon('M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4')
const MoonIcon     = () => icon('M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z')
const SunIcon      = () => icon('M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z')


