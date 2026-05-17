import { useState, useRef, useEffect, type FormEvent } from 'react'
import { useAuth } from '../auth/AuthContext'

type Tab = 'login' | 'register'

interface Props {
  onClose: () => void
  defaultTab?: Tab
}

export default function AuthModal({ onClose, defaultTab = 'login' }: Props) {
  const { login, register } = useAuth()
  const [tab, setTab] = useState<Tab>(defaultTab)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const backdropRef = useRef<HTMLDivElement>(null)
  const firstInputRef = useRef<HTMLInputElement>(null)

  // Focus first input on open
  useEffect(() => { firstInputRef.current?.focus() }, [tab])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  const resetForm = () => {
    setName(''); setEmail(''); setPassword(''); setConfirm(''); setError('')
  }

  const switchTab = (t: Tab) => { setTab(t); resetForm() }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (tab === 'register' && password !== confirm) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      if (tab === 'login') {
        await login(email, password)
      } else {
        await register(name, email, password)
      }
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => { if (e.target === backdropRef.current) onClose() }}
    >
      <div
        className="relative w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden"
        style={{ background: '#1a2535', border: '1px solid rgba(255,255,255,0.1)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <h2 className="text-white font-bold text-xl">
            {tab === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <button
            onClick={onClose}
            className="text-white/40 hover:text-white/70 transition-colors p-1 rounded-lg hover:bg-white/10"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex mx-6 mt-4 rounded-xl overflow-hidden" style={{ background: '#243044' }}>
          {(['login', 'register'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => switchTab(t)}
              className="flex-1 py-2 text-sm font-semibold capitalize transition-all"
              style={{
                background: tab === t ? '#6366f1' : 'transparent',
                color: tab === t ? '#fff' : 'rgba(255,255,255,0.45)',
                borderRadius: 10,
              }}
            >
              {t === 'login' ? 'Log In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pt-5 pb-6 flex flex-col gap-4">
          {tab === 'register' && (
            <Field label="Full name">
              <input
                ref={firstInputRef}
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </Field>
          )}

          <Field label="Email">
            <input
              ref={tab === 'login' ? firstInputRef : undefined}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </Field>

          <Field label="Password">
            <input
              type="password"
              placeholder={tab === 'register' ? 'Min. 6 characters' : '••••••••'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
            />
          </Field>

          {tab === 'register' && (
            <Field label="Confirm password">
              <input
                type="password"
                placeholder="••••••••"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                autoComplete="new-password"
              />
            </Field>
          )}

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 w-full py-2.5 rounded-xl font-semibold text-white text-sm transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
            style={{ background: '#6366f1' }}
          >
            {loading && <Spinner />}
            {loading
              ? tab === 'login' ? 'Logging in…' : 'Creating account…'
              : tab === 'login' ? 'Log In' : 'Create Account'}
          </button>

          <p className="text-center text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
            {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => switchTab(tab === 'login' ? 'register' : 'login')}
              className="underline hover:text-white/60 transition-colors"
            >
              {tab === 'login' ? 'Register' : 'Log In'}
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>
        {label}
      </span>
      <div
        className="[&>input]:w-full [&>input]:bg-transparent [&>input]:outline-none [&>input]:text-sm [&>input]:text-white [&>input]:placeholder:text-white/25"
        style={{
          background: '#243044',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 10,
          padding: '10px 14px',
        }}
      >
        {children}
      </div>
    </label>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}
