import UserMenu from './UserMenu'
import AuthModal from './AuthModal'
import { useState } from 'react'

interface Props {
  darkMode: boolean
  onHome: () => void
  onDownloadPng: () => void
  onDownloadSvg: () => void
  onReset: () => void
  onToggleDark: () => void
  hasOutput: boolean
}

export default function QrToolbar({ darkMode, onHome, onDownloadPng, onDownloadSvg, onReset, onToggleDark, hasOutput }: Props) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)

  return (
    <>
      {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}
      <header className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-slate-700 select-none shrink-0">
        <span
          onClick={onHome}
          className="font-bold text-indigo-600 dark:text-indigo-400 text-base tracking-tight shrink-0 cursor-pointer hover:text-indigo-500 transition-colors"
        >
          DEV Magic Box
        </span>

        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/25 shrink-0">
          QR Code
        </span>

        <div className="flex-1" />

        <button onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <ResetIcon /> Reset
        </button>

        <div className="w-px h-4 bg-slate-200 dark:bg-slate-700" />

        <button onClick={onDownloadPng} disabled={!hasOutput}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <DownloadIcon /> PNG
        </button>

        <button onClick={onDownloadSvg} disabled={!hasOutput}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          <DownloadIcon /> SVG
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

const icon = (d: string, w = 16) => (
  <svg width={w} height={w} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)

const DownloadIcon = () => icon('M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4')
const ResetIcon   = () => icon('M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15')
const MoonIcon    = () => icon('M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z')
const SunIcon     = () => icon('M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z')
