import { useState, useMemo } from 'react'

export interface QueryParam {
  key:     string
  values:  string[]
  isArray: boolean
}

const SAMPLE = 'https://api.example.com/search?q=hello+world&page=1&limit=10&tags=js&tags=typescript&sort=created_at&order=desc&filter%5Bstatus%5D=active'

export function useQueryString() {
  const [input, setInput] = useState(SAMPLE)

  const { params, rawQuery, baseUrl, error } = useMemo(() => {
    const raw = input.trim()
    if (!raw) return { params: [], rawQuery: '', baseUrl: '', error: null }
    try {
      let qs = raw
      let baseUrl = ''

      if (raw.includes('?')) {
        const idx = raw.indexOf('?')
        baseUrl = raw.slice(0, idx)
        qs = raw.slice(idx)
      } else if (!raw.startsWith('?') && !raw.includes('=')) {
        return { params: [], rawQuery: '', baseUrl: raw, error: null }
      }

      if (!qs.startsWith('?')) qs = '?' + qs
      const sp = new URLSearchParams(qs)
      const rawQuery = qs.slice(1)
      const map = new Map<string, string[]>()
      for (const [k, v] of sp) {
        if (!map.has(k)) map.set(k, [])
        map.get(k)!.push(v)
      }
      const params: QueryParam[] = Array.from(map.entries()).map(([key, values]) => ({
        key, values, isArray: values.length > 1,
      }))
      return { params, rawQuery, baseUrl, error: null }
    } catch (e: unknown) {
      return { params: [], rawQuery: '', baseUrl: '', error: (e as Error).message }
    }
  }, [input])

  const asJson = useMemo(() => {
    if (params.length === 0) return ''
    const obj: Record<string, string | string[]> = {}
    for (const p of params) obj[p.key] = p.isArray ? p.values : p.values[0]
    return JSON.stringify(obj, null, 2)
  }, [params])

  return { input, setInput, params, rawQuery, baseUrl, asJson, error }
}
