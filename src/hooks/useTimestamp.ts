import { useState, useEffect } from 'react'

export interface DateFormats {
  sec: number
  ms: number
  iso: string
  utc: string
  local: string
  relative: string
}

function formatRelative(ms: number): string {
  const diffMs = ms - Date.now()
  const abs = Math.abs(diffMs)
  const seconds = Math.floor(abs / 1000)
  const minutes = Math.floor(abs / 60000)
  const hours = Math.floor(abs / 3600000)
  const days = Math.floor(abs / 86400000)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  let label: string
  if (abs < 5000) label = 'just now'
  else if (seconds < 60) label = `${seconds} seconds`
  else if (minutes < 60) label = `${minutes} minute${minutes !== 1 ? 's' : ''}`
  else if (hours < 24) label = `${hours} hour${hours !== 1 ? 's' : ''}`
  else if (days < 7) label = `${days} day${days !== 1 ? 's' : ''}`
  else if (weeks < 5) label = `${weeks} week${weeks !== 1 ? 's' : ''}`
  else if (months < 12) label = `${months} month${months !== 1 ? 's' : ''}`
  else label = `${years} year${years !== 1 ? 's' : ''}`

  if (abs < 5000) return label
  return diffMs < 0 ? `${label} ago` : `in ${label}`
}

function toFormats(ms: number): DateFormats {
  const d = new Date(ms)
  return {
    sec: Math.floor(ms / 1000),
    ms,
    iso: d.toISOString(),
    utc: d.toUTCString(),
    local: d.toLocaleString(),
    relative: formatRelative(ms),
  }
}

function currentDatetimeLocal(): string {
  const now = new Date()
  now.setSeconds(0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`
}

export function useTimestamp() {
  const [tsInput, setTsInput] = useState('')
  const [dateInput, setDateInput] = useState(currentDatetimeLocal)
  const [nowMs, setNowMs] = useState(Date.now)

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // Derive from tsInput
  let tsFormats: DateFormats | null = null
  let tsError: string | null = null
  if (tsInput.trim() !== '') {
    const raw = tsInput.trim()
    const num = Number(raw)
    if (isNaN(num) || raw === '') {
      tsError = 'Invalid number'
    } else {
      // auto-detect: if > 1e12 treat as ms, else as seconds
      const ms = num > 1e12 ? num : num * 1000
      if (ms < -62167219200000 || ms > 32503680000000) {
        tsError = 'Timestamp out of reasonable range'
      } else {
        tsFormats = toFormats(ms)
      }
    }
  }

  // Derive from dateInput
  let dateFormats: DateFormats | null = null
  if (dateInput) {
    const d = new Date(dateInput)
    if (!isNaN(d.getTime())) {
      dateFormats = toFormats(d.getTime())
    }
  }

  const setNow = () => setDateInput(currentDatetimeLocal())

  return {
    tsInput,
    setTsInput,
    dateInput,
    setDateInput,
    nowMs,
    tsFormats,
    tsError,
    dateFormats,
    setNow,
  }
}
