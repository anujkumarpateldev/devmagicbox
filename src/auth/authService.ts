/**
 * Auth service — swap the mock bodies for real fetch/axios calls
 * when you wire up a backend. The context and UI don't change.
 *
 * Swap pattern:
 *   const res = await fetch('/api/auth/login', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(payload),
 *   })
 *   if (!res.ok) throw new Error((await res.json()).message)
 *   return res.json() as Promise<User>
 */

import type { LoginPayload, RegisterPayload, User } from './types'

const STORAGE_KEY = 'devmagicbox_session'

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

function toTitleCase(str: string) {
  return str.replace(/[._\-+]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

export const authService = {
  /* ── login ─────────────────────────────────────────────── */
  async login({ email, password }: LoginPayload): Promise<User> {
    // TODO: replace mock with real API call
    await pause(700)
    if (!email.includes('@')) throw new Error('Enter a valid email address.')
    if (password.length < 6) throw new Error('Invalid email or password.')

    return {
      id: crypto.randomUUID(),
      name: toTitleCase(email.split('@')[0]),
      email,
    }
  },

  /* ── register ───────────────────────────────────────────── */
  async register({ name, email, password }: RegisterPayload): Promise<User> {
    // TODO: replace mock with real API call
    await pause(700)
    if (!email.includes('@')) throw new Error('Enter a valid email address.')
    if (password.length < 6) throw new Error('Password must be at least 6 characters.')

    return {
      id: crypto.randomUUID(),
      name: name.trim(),
      email,
    }
  },

  /* ── logout ─────────────────────────────────────────────── */
  async logout(): Promise<void> {
    // TODO: replace mock with real API call (e.g. invalidate server session/token)
    await pause(200)
  },

  /* ── restore session ────────────────────────────────────── */
  async getSession(): Promise<User | null> {
    // TODO: replace with: GET /api/auth/me — return null on 401
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as User
    } catch {
      return null
    }
  },

  /* ── helpers used by context ────────────────────────────── */
  persistSession(user: User) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  },

  clearSession() {
    localStorage.removeItem(STORAGE_KEY)
  },
}
