import { useState, useMemo } from 'react'

const MONTH_NAMES: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
}

const DOW_NAMES: Record<string, number> = {
  sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6,
}

function parseField(field: string, min: number, max: number, names?: Record<string, number>): number[] | null {
  // Resolve names first
  const resolveToken = (tok: string): string => {
    const lower = tok.toLowerCase()
    if (names && lower in names) return String(names[lower])
    return tok
  }

  const parseRange = (part: string, step?: number): number[] | null => {
    const resolved = resolveToken(part)
    if (resolved === '*') {
      const s = step ?? 1
      const res: number[] = []
      for (let i = min; i <= max; i += s) res.push(i)
      return res
    }
    if (resolved.includes('-')) {
      const [a, b] = resolved.split('-').map(t => parseInt(resolveToken(t), 10))
      if (isNaN(a) || isNaN(b) || a < min || b > max || a > b) return null
      const s = step ?? 1
      const res: number[] = []
      for (let i = a; i <= b; i += s) res.push(i)
      return res
    }
    const n = parseInt(resolved, 10)
    if (isNaN(n) || n < min || n > max) return null
    if (step && step > 1) {
      const res: number[] = []
      for (let i = n; i <= max; i += step) res.push(i)
      return res
    }
    return [n]
  }

  if (field === '*') {
    const res: number[] = []
    for (let i = min; i <= max; i++) res.push(i)
    return res
  }

  // Handle step: */n or range/n
  if (field.includes('/')) {
    const slashIdx = field.lastIndexOf('/')
    const base = field.slice(0, slashIdx)
    const stepStr = field.slice(slashIdx + 1)
    const step = parseInt(stepStr, 10)
    if (isNaN(step) || step < 1) return null
    return parseRange(base, step)
  }

  // Handle list: a,b,c
  if (field.includes(',')) {
    const parts = field.split(',')
    const result: number[] = []
    for (const p of parts) {
      const vals = parseRange(p)
      if (!vals) return null
      for (const v of vals) if (!result.includes(v)) result.push(v)
    }
    result.sort((a, b) => a - b)
    return result
  }

  return parseRange(field)
}

function buildDescription(
  minuteField: string,
  hourField: string,
  domField: string,
  monthField: string,
  dowField: string,
): string {
  const isAll = (f: string) => f === '*'

  // Every minute
  if (minuteField === '*' && isAll(hourField) && isAll(domField) && isAll(monthField) && isAll(dowField)) {
    return 'Every minute'
  }

  // Every N minutes
  const everyNMin = minuteField.match(/^\*\/(\d+)$/)
  if (everyNMin && isAll(hourField) && isAll(domField) && isAll(monthField) && isAll(dowField)) {
    const n = parseInt(everyNMin[1])
    return n === 1 ? 'Every minute' : `Every ${n} minutes`
  }

  // Every hour at :MM
  if (isAll(hourField) && isAll(domField) && isAll(monthField) && isAll(dowField)) {
    const min = parseInt(minuteField)
    if (!isNaN(min)) {
      return `Every hour at :${String(min).padStart(2, '0')}`
    }
  }

  const formatTime = (h: number, m: number) => {
    const period = h >= 12 ? 'PM' : 'AM'
    const h12 = h % 12 === 0 ? 12 : h % 12
    return `${h12}:${String(m).padStart(2, '0')} ${period}`
  }

  const DOW_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  const hourNum = parseInt(hourField)
  const minNum = parseInt(minuteField)
  const hasSingleHour = !isNaN(hourNum) && String(hourNum) === hourField
  const hasSingleMin = !isNaN(minNum) && String(minNum) === minuteField

  if (hasSingleHour && hasSingleMin) {
    const timeStr = formatTime(hourNum, minNum)

    // Daily at H:MM
    if (isAll(domField) && isAll(monthField) && isAll(dowField)) {
      return `Daily at ${timeStr}`
    }

    // Every weekday at H:MM
    const dowNum = parseInt(dowField)
    if (isAll(domField) && isAll(monthField) && !isNaN(dowNum) && String(dowNum) === dowField) {
      return `Every ${DOW_LABELS[dowNum]} at ${timeStr}`
    }

    // DOW range like 1-5
    if (isAll(domField) && isAll(monthField) && dowField === '1-5') {
      return `Weekdays (Mon–Fri) at ${timeStr}`
    }

    // Monthly on the Nth at H:MM
    const domNum = parseInt(domField)
    if (!isNaN(domNum) && String(domNum) === domField && isAll(monthField) && isAll(dowField)) {
      const suffix = domNum === 1 ? 'st' : domNum === 2 ? 'nd' : domNum === 3 ? 'rd' : 'th'
      return `Monthly on the ${domNum}${suffix} at ${timeStr}`
    }
  }

  // Fall back to field-by-field
  const descField = (f: string, unit: string, names?: string[]) => {
    if (f === '*') return `every ${unit}`
    const everyN = f.match(/^\*\/(\d+)$/)
    if (everyN) return `every ${everyN[1]} ${unit}s`
    if (names) {
      const n = parseInt(f)
      if (!isNaN(n) && names[n]) return `${unit} ${names[n]}`
    }
    return `${unit} ${f}`
  }

  const MONTH_LABELS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const parts: string[] = []
  parts.push(descField(minuteField, 'minute'))
  parts.push(descField(hourField, 'hour'))
  if (!isAll(domField)) parts.push(descField(domField, 'day-of-month'))
  if (!isAll(monthField)) parts.push(descField(monthField, 'month', MONTH_LABELS))
  if (!isAll(dowField)) parts.push(descField(dowField, 'weekday', DOW_LABELS))

  return 'At ' + parts.join(', ')
}

function computeNextOccurrences(
  mins: number[],
  hours: number[],
  doms: number[],
  months: number[],
  dows: number[],
): Date[] {
  const results: Date[] = []
  const start = new Date()
  start.setSeconds(0, 0)
  start.setMinutes(start.getMinutes() + 1)

  const cur = new Date(start)
  const limit = 2_000_000

  for (let i = 0; i < limit && results.length < 8; i++) {
    const m = cur.getMinutes()
    const h = cur.getHours()
    const dom = cur.getDate()
    const month = cur.getMonth() + 1
    const dow = cur.getDay()

    if (
      mins.includes(m) &&
      hours.includes(h) &&
      doms.includes(dom) &&
      months.includes(month) &&
      dows.includes(dow)
    ) {
      results.push(new Date(cur))
      cur.setMinutes(cur.getMinutes() + 1)
    } else {
      cur.setMinutes(cur.getMinutes() + 1)
    }
  }

  return results
}

export function useCron() {
  const [expr, setExpr] = useState('*/15 * * * *')

  const result = useMemo(() => {
    const trimmed = expr.trim()
    if (!trimmed) {
      return { isValid: false, description: '', nextOccurrences: [], error: null, fields: null }
    }

    const parts = trimmed.split(/\s+/)
    if (parts.length !== 5) {
      return {
        isValid: false,
        description: '',
        nextOccurrences: [],
        error: `Expected 5 fields, got ${parts.length}`,
        fields: null,
      }
    }

    const [mf, hf, domf, monthf, dowf] = parts

    const mins   = parseField(mf,    0,  59)
    const hours  = parseField(hf,    0,  23)
    const doms   = parseField(domf,  1,  31)
    const months = parseField(monthf, 1, 12, MONTH_NAMES)
    const dows   = parseField(dowf,  0,   6, DOW_NAMES)

    if (!mins || !hours || !doms || !months || !dows) {
      return {
        isValid: false,
        description: '',
        nextOccurrences: [],
        error: 'Invalid cron expression',
        fields: null,
      }
    }

    const description = buildDescription(mf, hf, domf, monthf, dowf)
    const nextOccurrences = computeNextOccurrences(mins, hours, doms, months, dows)

    return {
      isValid: true,
      description,
      nextOccurrences,
      error: null,
      fields: [
        { name: 'minute', value: mf },
        { name: 'hour', value: hf },
        { name: 'day-of-month', value: domf },
        { name: 'month', value: monthf },
        { name: 'day-of-week', value: dowf },
      ],
    }
  }, [expr])

  return { expr, setExpr, ...result }
}
