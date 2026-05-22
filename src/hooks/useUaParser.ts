import { useState, useMemo } from 'react'
import { UAParser } from 'ua-parser-js'

export const UA_SAMPLES = [
  { label: 'Chrome / Windows', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
  { label: 'Safari / iPhone',  ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' },
  { label: 'Firefox / Mac',    ua: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.0; rv:120.0) Gecko/20100101 Firefox/120.0' },
  { label: 'Chrome / Android', ua: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36' },
  { label: 'Edge / Windows',   ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0' },
  { label: 'Googlebot',        ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
]

export function useUaParser() {
  const [ua, setUa] = useState(() => {
    const sample = UA_SAMPLES[0]
    return typeof navigator !== 'undefined' ? navigator.userAgent : sample.ua
  })

  const result = useMemo(() => {
    if (!ua.trim()) return null
    return UAParser(ua)
  }, [ua])

  const loadCurrent = () => {
    if (typeof navigator !== 'undefined') setUa(navigator.userAgent)
  }

  return { ua, setUa, result, loadCurrent }
}
