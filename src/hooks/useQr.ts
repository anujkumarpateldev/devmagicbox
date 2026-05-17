import { useState, useCallback, useEffect } from 'react'
import QRCode from 'qrcode'

export type ErrorLevel = 'L' | 'M' | 'Q' | 'H'

export interface QrOptions {
  errorLevel: ErrorLevel
  size: number
  margin: number
  darkColor: string
  lightColor: string
}

const DEFAULTS: QrOptions = {
  errorLevel: 'M',
  size: 320,
  margin: 2,
  darkColor: '#000000',
  lightColor: '#ffffff',
}

export function useQr() {
  const [text, setText] = useState('https://devmagicbox.dev')
  const [options, setOptions] = useState<QrOptions>(DEFAULTS)
  const [logo, setLogo] = useState<string | null>(null)
  const [dataUrl, setDataUrl] = useState<string>('')
  const [svgString, setSvgString] = useState<string>('')
  const [error, setError] = useState<string | null>(null)

  const generate = useCallback(async (input: string, opts: QrOptions, logoSrc: string | null) => {
    if (!input.trim()) {
      setDataUrl(''); setSvgString(''); setError(null)
      return
    }
    try {
      // Auto-upgrade error correction when logo is present (needs ≥ Q for scanability)
      const effectiveLevel: ErrorLevel =
        logoSrc && (opts.errorLevel === 'L' || opts.errorLevel === 'M') ? 'H' : opts.errorLevel

      // Canvas path (required for logo compositing, used for PNG)
      const canvas = document.createElement('canvas')
      await QRCode.toCanvas(canvas, input, {
        errorCorrectionLevel: effectiveLevel,
        width: opts.size,
        margin: opts.margin,
        color: { dark: opts.darkColor, light: opts.lightColor },
      })

      if (logoSrc) {
        const ctx = canvas.getContext('2d')!
        const img = new Image()
        img.src = logoSrc
        await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('Logo load failed')) })
        const logoSize = Math.floor(opts.size * 0.22)
        const pad = 8
        const x = Math.floor((opts.size - logoSize) / 2)
        const y = Math.floor((opts.size - logoSize) / 2)
        ctx.fillStyle = opts.lightColor
        ctx.fillRect(x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2)
        ctx.drawImage(img, x, y, logoSize, logoSize)
      }

      setDataUrl(canvas.toDataURL('image/png'))

      // SVG path (logo not composited — vector format)
      const svg = await QRCode.toString(input, {
        type: 'svg',
        errorCorrectionLevel: effectiveLevel,
        width: opts.size,
        margin: opts.margin,
        color: { dark: opts.darkColor, light: opts.lightColor },
      })
      setSvgString(svg)
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate QR code')
      setDataUrl(''); setSvgString('')
    }
  }, [])

  useEffect(() => { generate(text, options, logo) }, [text, options, logo, generate])

  const downloadPng = useCallback(() => {
    if (!dataUrl) return
    const a = document.createElement('a')
    a.href = dataUrl; a.download = 'qrcode.png'; a.click()
  }, [dataUrl])

  const downloadSvg = useCallback(() => {
    if (!svgString) return
    const blob = new Blob([svgString], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'qrcode.svg'; a.click()
    URL.revokeObjectURL(url)
  }, [svgString])

  const updateOption = useCallback(<K extends keyof QrOptions>(key: K, value: QrOptions[K]) => {
    setOptions(prev => ({ ...prev, [key]: value }))
  }, [])

  const resetOptions = useCallback(() => { setOptions(DEFAULTS); setLogo(null) }, [])

  const logoAutoUpgraded = !!logo && (options.errorLevel === 'L' || options.errorLevel === 'M')

  return {
    text, setText,
    options, updateOption, resetOptions,
    logo, setLogo,
    dataUrl, svgString, error,
    downloadPng, downloadSvg,
    logoAutoUpgraded,
  }
}
