import { useState, useMemo, useCallback } from 'react'

/* ── Types ──────────────────────────────────────────────────────────────── */

export type Delimiter = 'auto' | ',' | ';' | '\t' | '|'
export type OutputMode = 'json-objects' | 'json-arrays' | 'xml'

export interface ParsedCsv {
  headers: string[]
  rows: string[][]
  rowCount: number
  colCount: number
  detectedDelimiter: string
}

/* ── Delimiter detection ─────────────────────────────────────────────────── */

function detectDelimiter(raw: string): ',' | ';' | '\t' | '|' {
  const line = raw.split('\n')[0] ?? ''
  const counts: Record<string, number> = {
    ',':  (line.match(/,/g)  ?? []).length,
    ';':  (line.match(/;/g)  ?? []).length,
    '\t': (line.match(/\t/g) ?? []).length,
    '|':  (line.match(/\|/g) ?? []).length,
  }
  const max = Math.max(...Object.values(counts))
  if (max === 0) return ','
  return (Object.entries(counts).find(([, v]) => v === max)?.[0] ?? ',') as ',' | ';' | '\t' | '|'
}

/* ── RFC 4180 CSV parser ─────────────────────────────────────────────────── */

function parseCsvRaw(raw: string, delim: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false
  let i = 0

  while (i < raw.length) {
    const ch = raw[i]

    if (inQuotes) {
      if (ch === '"' && raw[i + 1] === '"') { field += '"'; i += 2; continue }
      if (ch === '"') { inQuotes = false; i++; continue }
      field += ch; i++; continue
    }

    if (ch === '"') { inQuotes = true; i++; continue }

    if (ch === delim) { row.push(field); field = ''; i++; continue }

    if (ch === '\r' && raw[i + 1] === '\n') {
      row.push(field); rows.push(row); row = []; field = ''; i += 2; continue
    }
    if (ch === '\n') {
      row.push(field); rows.push(row); row = []; field = ''; i++; continue
    }

    field += ch; i++
  }

  // Flush last row (no trailing newline case)
  if (field || row.length > 0) { row.push(field); rows.push(row) }

  // Drop empty trailing rows
  while (rows.length > 0 && rows[rows.length - 1].every(f => f === '')) rows.pop()

  return rows
}

/* ── Public parse function ───────────────────────────────────────────────── */

export function parseCsv(raw: string, delimiter: Delimiter, hasHeader: boolean): ParsedCsv {
  const empty: ParsedCsv = { headers: [], rows: [], rowCount: 0, colCount: 0, detectedDelimiter: ',' }
  if (!raw.trim()) return empty

  const delim = delimiter === 'auto' ? detectDelimiter(raw) : delimiter
  const allRows = parseCsvRaw(raw, delim)
  if (allRows.length === 0) return { ...empty, detectedDelimiter: delim }

  const colCount = Math.max(...allRows.map(r => r.length))
  const normalized = allRows.map(r => {
    const row = [...r]
    while (row.length < colCount) row.push('')
    return row
  })

  if (hasHeader) {
    const [headerRow, ...dataRows] = normalized
    const headers = headerRow.map((h, i) => h.trim() || `column_${i + 1}`)
    return { headers, rows: dataRows, rowCount: dataRows.length, colCount, detectedDelimiter: delim }
  }

  const headers = Array.from({ length: colCount }, (_, i) => `column_${i + 1}`)
  return { headers, rows: normalized, rowCount: normalized.length, colCount, detectedDelimiter: delim }
}

/* ── JSON converters ─────────────────────────────────────────────────────── */

export function toJsonObjects(parsed: ParsedCsv, pretty: boolean): string {
  const objs = parsed.rows.map(row =>
    Object.fromEntries(parsed.headers.map((h, i) => [h, row[i] ?? '']))
  )
  return JSON.stringify(objs, null, pretty ? 2 : undefined)
}

export function toJsonArrays(parsed: ParsedCsv, pretty: boolean): string {
  return JSON.stringify([parsed.headers, ...parsed.rows], null, pretty ? 2 : undefined)
}

/* ── XML converter ───────────────────────────────────────────────────────── */

function sanitizeXmlName(name: string): string {
  let s = name.trim().replace(/[^a-zA-Z0-9._-]/g, '_')
  if (/^[^a-zA-Z_]/.test(s)) s = '_' + s
  return s || 'field'
}

function escapeXml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function toXml(parsed: ParsedCsv, rootEl: string, rowEl: string, pretty: boolean): string {
  const root = sanitizeXmlName(rootEl) || 'root'
  const row  = sanitizeXmlName(rowEl)  || 'row'
  const fieldNames = parsed.headers.map(sanitizeXmlName)
  const nl = pretty ? '\n' : ''
  const ind = pretty ? '  ' : ''

  const rowsXml = parsed.rows.map(r => {
    const fields = fieldNames
      .map((name, i) => `${ind}${ind}<${name}>${escapeXml(r[i] ?? '')}</${name}>`)
      .join(nl)
    return `${ind}<${row}>${nl}${fields}${nl}${ind}</${row}>`
  }).join(nl)

  return `<?xml version="1.0" encoding="UTF-8"?>${nl}<${root}>${nl}${rowsXml}${nl}</${root}>`
}

/* ── Byte formatter ─────────────────────────────────────────────────────── */

export function fmtSize(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

/* ── Sample data ─────────────────────────────────────────────────────────── */

export const SAMPLE_CSV = `id,name,age,email,role,active,joined
1,Alice Johnson,32,alice@example.com,admin,true,2021-03-15
2,Bob Smith,28,bob@example.com,developer,true,2022-07-01
3,Carol White,35,carol@example.com,designer,false,2020-11-20
4,David Brown,41,david@example.com,manager,true,2019-05-08
5,Eve Davis,26,eve@example.com,developer,true,2023-01-12`

/* ── Hook ───────────────────────────────────────────────────────────────── */

export function useCsv() {
  const [input, setInput] = useState('')
  const [delimiter, setDelimiter] = useState<Delimiter>('auto')
  const [hasHeader, setHasHeader] = useState(true)
  const [outputMode, setOutputMode] = useState<OutputMode>('json-objects')
  const [pretty, setPretty] = useState(true)
  const [rootEl, setRootEl] = useState('root')
  const [rowEl, setRowEl] = useState('row')

  const parsed = useMemo(
    () => parseCsv(input, delimiter, hasHeader),
    [input, delimiter, hasHeader],
  )

  const output = useMemo(() => {
    if (!parsed.headers.length) return ''
    if (outputMode === 'json-objects') return toJsonObjects(parsed, pretty)
    if (outputMode === 'json-arrays')  return toJsonArrays(parsed, pretty)
    return toXml(parsed, rootEl, rowEl, pretty)
  }, [parsed, outputMode, pretty, rootEl, rowEl])

  const clear = useCallback(() => setInput(''), [])

  const loadSample = useCallback(() => setInput(SAMPLE_CSV), [])

  const download = useCallback(() => {
    if (!output) return
    const isXml = outputMode === 'xml'
    const blob = new Blob([output], { type: isXml ? 'application/xml' : 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `converted${isXml ? '.xml' : '.json'}`; a.click()
    URL.revokeObjectURL(url)
  }, [output, outputMode])

  return {
    input, setInput, delimiter, setDelimiter,
    hasHeader, setHasHeader, outputMode, setOutputMode,
    pretty, setPretty, rootEl, setRootEl, rowEl, setRowEl,
    parsed, output, clear, loadSample, download,
  }
}
