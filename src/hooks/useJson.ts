import { useState, useCallback } from 'react'

export interface JsonError {
  message: string
  line?: number
  column?: number
  position?: number
}

export interface JsonStats {
  rootType: string
  topLevelCount: number
  totalNodes: number
  maxDepth: number
  byteSize: number
}

function parseError(e: unknown, raw: string): JsonError {
  if (!(e instanceof SyntaxError)) return { message: String(e) }

  const msg = e.message

  // V8 modern: "at position 42"
  const posMatch = msg.match(/at position (\d+)/i)
  if (posMatch) {
    const pos = parseInt(posMatch[1])
    const before = raw.substring(0, pos)
    const lines = before.split('\n')
    return { message: msg, position: pos, line: lines.length, column: lines[lines.length - 1].length + 1 }
  }

  // Firefox: "line 3 column 5"
  const lcMatch = msg.match(/line\s+(\d+)\s+column\s+(\d+)/i)
  if (lcMatch) {
    return { message: msg, line: parseInt(lcMatch[1]), column: parseInt(lcMatch[2]) }
  }

  return { message: msg }
}

function computeStats(value: unknown, depth = 0): Pick<JsonStats, 'totalNodes' | 'maxDepth'> {
  let totalNodes = 1
  let maxDepth = depth
  if (value && typeof value === 'object') {
    const entries = Object.values(value as Record<string, unknown>)
    for (const child of entries) {
      const sub = computeStats(child, depth + 1)
      totalNodes += sub.totalNodes
      maxDepth = Math.max(maxDepth, sub.maxDepth)
    }
  }
  return { totalNodes, maxDepth }
}

function getStats(parsed: unknown, raw: string): JsonStats {
  const rootType = Array.isArray(parsed) ? 'Array' : parsed === null ? 'Null' : typeof parsed === 'object' ? 'Object' : (typeof parsed as string).charAt(0).toUpperCase() + (typeof parsed as string).slice(1)
  const topLevelCount = parsed !== null && typeof parsed === 'object' ? Object.keys(parsed as object).length : 0
  const { totalNodes, maxDepth } = computeStats(parsed)
  return { rootType, topLevelCount, totalNodes, maxDepth, byteSize: new TextEncoder().encode(raw).length }
}

const DEFAULT_JSON = `{
  "name": "DEV Magic Box",
  "version": "1.0.0",
  "features": [
    "Markdown Editor",
    "JSON Validator",
    "Live Preview"
  ],
  "settings": {
    "darkMode": false,
    "autoSave": true,
    "fontSize": 14
  }
}`

export function useJson() {
  const [raw, setRawState] = useState(DEFAULT_JSON)
  const [parsed, setParsed] = useState<unknown>(() => JSON.parse(DEFAULT_JSON))
  const [error, setError] = useState<JsonError | null>(null)
  const [filename, setFilename] = useState('data.json')

  const setRaw = useCallback((text: string) => {
    setRawState(text)
    if (!text.trim()) { setParsed(null); setError(null); return }
    try {
      setParsed(JSON.parse(text))
      setError(null)
    } catch (e) {
      setParsed(null)
      setError(parseError(e, text))
    }
  }, [])

  const format = useCallback(() => {
    try {
      const p = JSON.parse(raw)
      setRaw(JSON.stringify(p, null, 2))
    } catch { /* already showing error */ }
  }, [raw, setRaw])

  const minify = useCallback(() => {
    try {
      setRaw(JSON.stringify(JSON.parse(raw)))
    } catch { /* already showing error */ }
  }, [raw, setRaw])

  const loadFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result
      if (typeof text === 'string') { setRaw(text); setFilename(file.name) }
    }
    reader.readAsText(file)
  }, [setRaw])

  const downloadFile = useCallback(() => {
    const content = parsed ? JSON.stringify(parsed, null, 2) : raw
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [parsed, raw, filename])

  const stats: JsonStats | null = parsed !== null && parsed !== undefined ? getStats(parsed, raw) : null
  const isValid = error === null && raw.trim() !== ''

  return { raw, parsed, error, isValid, stats, filename, setRaw, format, minify, loadFile, downloadFile }
}
