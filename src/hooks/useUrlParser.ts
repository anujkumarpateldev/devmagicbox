import { useState, useMemo } from 'react'

export interface ParsedUrl {
  href: string
  protocol: string
  username: string
  password: string
  hostname: string
  port: string
  host: string
  origin: string
  pathname: string
  search: string
  params: { key: string; value: string }[]
  hash: string
}

const DEFAULT_INPUT = 'https://user:pass@api.example.com:8080/v2/search?q=hello&page=2#results'

export function useUrlParser() {
  const [input, setInput] = useState(DEFAULT_INPUT)

  const { parsed, error } = useMemo(() => {
    const trimmed = input.trim()
    if (!trimmed) return { parsed: null, error: null }

    let urlStr = trimmed
    // prepend https:// if no scheme
    if (!/^[a-zA-Z][a-zA-Z0-9+\-.]*:\/\//.test(urlStr)) {
      urlStr = 'https://' + urlStr
    }

    try {
      const u = new URL(urlStr)
      const params: { key: string; value: string }[] = []
      u.searchParams.forEach((value, key) => params.push({ key, value }))

      const parsed: ParsedUrl = {
        href: u.href,
        protocol: u.protocol.replace(':', ''),
        username: u.username,
        password: u.password,
        hostname: u.hostname,
        port: u.port,
        host: u.host,
        origin: u.origin,
        pathname: u.pathname,
        search: u.search,
        params,
        hash: u.hash.replace('#', ''),
      }
      return { parsed, error: null }
    } catch (e) {
      return { parsed: null, error: 'Invalid URL — could not be parsed' }
    }
  }, [input])

  return { input, setInput, parsed, error }
}
