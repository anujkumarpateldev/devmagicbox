import { useState } from 'react'
import UserMenu from './UserMenu'
import AuthModal from './AuthModal'

interface Props {
  darkMode: boolean
  onHome: () => void
  onClear: () => void
  onLoadSample: () => void
  onToggleDark: () => void
}

export default function CsvToolbar({ darkMode, onHome, onClear, onLoadSample, onToggleDark }: Props) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)

  return (
    <>
      {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}
      <header className="flex items-center gap-3 px-4 py-2 bg-white dark:bg-gray-900 border-b border-slate-200 dark:border-slate-700 select-none shrink-0">
        <span onClick={onHome}
          className="font-bold text-indigo-600 dark:text-indigo-400 text-base tracking-tight shrink-0 cursor-pointer hover:text-indigo-500 transition-colors">
          DEV Magic Box
        </span>

        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
          CSV
        </span>

        <div className="flex-1" />

        <button onClick={onLoadSample}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <SparkleIcon /> Sample
        </button>

        <button onClick={onClear}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
          <ClearIcon /> Clear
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

const icon = (d: string) => (
  <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const SparkleIcon = () => icon('M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z')
const ClearIcon   = () => icon('M6 18L18 6M6 6l12 12')
const MoonIcon    = () => icon('M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z')
const SunIcon     = () => icon('M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z')
