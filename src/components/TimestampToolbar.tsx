import { useState } from 'react'
import UserMenu from './UserMenu'
import AuthModal from './AuthModal'

interface Props {
  darkMode: boolean
  onHome: () => void
  onNow: () => void
  onToggleDark: () => void
}

export default function TimestampToolbar({ darkMode, onHome, onNow, onToggleDark }: Props) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)

  return (
    <>
      {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}
      <header
        className="flex items-center gap-3 px-4 py-2 border-b border-white/10 select-none shrink-0"
        style={{ background: 'rgba(26,37,53,0.97)' }}
      >
        <span
          onClick={onHome}
          className="flex items-baseline gap-1.5 shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          <span className="text-[9px] font-semibold tracking-[0.18em] text-white/50 uppercase">DEV</span>
          <span className="text-sm font-bold text-white tracking-tight">Magic Box</span>
        </span>

        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/25 shrink-0">
          TIMESTAMP
        </span>

        <div className="flex-1" />

        <button
          onClick={onNow}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 text-xs font-semibold rounded-md bg-indigo-600/90 text-white hover:bg-indigo-600 transition-colors"
        >
          <ClockIcon />
          <span className="hidden sm:inline">Now</span>
        </button>

        <div className="w-px h-4 bg-white/15" />

        <button
          onClick={onToggleDark}
          className="p-1.5 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          title={darkMode ? 'Light mode' : 'Dark mode'}
        >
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

const ClockIcon = () => icon('M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z')
const MoonIcon  = () => icon('M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z')
const SunIcon   = () => icon('M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z')
