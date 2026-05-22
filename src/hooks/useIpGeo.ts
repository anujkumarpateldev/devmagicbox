import { useState, useEffect } from 'react'

export interface IpGeoData {
  ip:           string
  type:         string
  continent:    string
  country:      string
  country_code: string
  region:       string
  city:         string
  postal:       string
  latitude:     number
  longitude:    number
  flag?:        { emoji: string }
  connection?:  { asn: number; org: string; isp: string; domain: string }
  timezone?:    { id: string; abbr: string; utc: string; current_time: string }
}

export function useIpGeo() {
  const [data,    setData]    = useState<IpGeoData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetch('https://ipwho.is/')
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
      })
      .then((d: IpGeoData & { success?: boolean; message?: string }) => {
        if (cancelled) return
        if (d.success === false) throw new Error(d.message ?? 'Lookup failed')
        setData(d)
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message)
      })
      .finally(() => { if (!cancelled) setLoading(false) })

    return () => { cancelled = true }
  }, [])

  return { data, loading, error }
}
