import { useState, useMemo } from 'react'

export interface RGB  { r: number; g: number; b: number }
export interface HSL  { h: number; s: number; l: number }
export interface HSV  { h: number; s: number; v: number }
export interface CMYK { c: number; m: number; y: number; k: number }

function hexToRgb(hex: string): RGB | null {
  const s = hex.replace('#', '').trim()
  if (s.length === 3) {
    return { r: parseInt(s[0]+s[0], 16), g: parseInt(s[1]+s[1], 16), b: parseInt(s[2]+s[2], 16) }
  }
  if (s.length === 6) {
    return { r: parseInt(s.slice(0,2), 16), g: parseInt(s.slice(2,4), 16), b: parseInt(s.slice(4,6), 16) }
  }
  return null
}

export function rgbToHex({ r, g, b }: RGB): string {
  return '#' + [r, g, b].map(c => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0').toUpperCase()).join('')
}

function rgbToHsl({ r, g, b }: RGB): HSL {
  const rn = r/255, gn = g/255, bn = b/255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  let h = 0, s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break
      case gn: h = (bn - rn) / d + 2; break
      case bn: h = (rn - gn) / d + 4; break
    }
    h /= 6
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

function rgbToHsv({ r, g, b }: RGB): HSV {
  const rn = r/255, gn = g/255, bn = b/255
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn)
  const v = max
  const d = max - min
  const s = max === 0 ? 0 : d / max
  let h = 0
  if (max !== min) {
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break
      case gn: h = (bn - rn) / d + 2; break
      case bn: h = (rn - gn) / d + 4; break
    }
    h /= 6
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) }
}

function rgbToCmyk({ r, g, b }: RGB): CMYK {
  const rn = r/255, gn = g/255, bn = b/255
  const k = 1 - Math.max(rn, gn, bn)
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 }
  return {
    c: Math.round((1 - rn - k) / (1 - k) * 100),
    m: Math.round((1 - gn - k) / (1 - k) * 100),
    y: Math.round((1 - bn - k) / (1 - k) * 100),
    k: Math.round(k * 100),
  }
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  s /= 100; l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
  }
  return { r: Math.round(f(0)*255), g: Math.round(f(8)*255), b: Math.round(f(4)*255) }
}

export function useColorConverter() {
  const [hex,     setHexRaw]  = useState('#3B82F6')
  const [hexText, setHexText] = useState('#3B82F6')

  const setHex = (value: string) => {
    setHexText(value)
    const rgb = hexToRgb(value)
    if (rgb) setHexRaw(rgbToHex(rgb))
  }

  const setFromRgb = (r: number, g: number, b: number) => {
    const h = rgbToHex({ r, g, b })
    setHexRaw(h)
    setHexText(h)
  }

  const setFromPicker = (value: string) => {
    setHexRaw(value.toUpperCase())
    setHexText(value.toUpperCase())
  }

  const { rgb, hsl, hsv, cmyk } = useMemo(() => {
    const rgb = hexToRgb(hex)
    if (!rgb) return { rgb: null, hsl: null, hsv: null, cmyk: null }
    return { rgb, hsl: rgbToHsl(rgb), hsv: rgbToHsv(rgb), cmyk: rgbToCmyk(rgb) }
  }, [hex])

  return { hex, hexText, setHex, setFromPicker, setFromRgb, rgb, hsl, hsv, cmyk }
}
