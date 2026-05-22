import { useState, useEffect, useRef } from 'react'
import QrToolbar from '../components/QrToolbar'
import { useQr, type ErrorLevel } from '../hooks/useQr'

/* ─── Type catalogue ─────────────────────────────────────────────────────── */

type QrCategory = 'basic' | 'contact' | 'comm' | 'calendar' | 'location' | 'platform' | 'payment' | 'other'

interface TypeOption { value: string; label: string; category: QrCategory; emoji: string }

const TYPES: TypeOption[] = [
  { value: 'url',        label: 'URL',            category: 'basic',    emoji: '🔗' },
  { value: 'text',       label: 'Plain Text',      category: 'basic',    emoji: '📝' },
  { value: 'email',      label: 'Email',           category: 'comm',     emoji: '📧' },
  { value: 'phone',      label: 'Phone',           category: 'comm',     emoji: '📞' },
  { value: 'sms',        label: 'SMS / MMS',       category: 'comm',     emoji: '💬' },
  { value: 'vcard',      label: 'vCard',           category: 'contact',  emoji: '👤' },
  { value: 'mecard',     label: 'MeCard',          category: 'contact',  emoji: '📇' },
  { value: 'bizcard',    label: 'BIZCARD',         category: 'contact',  emoji: '💼' },
  { value: 'event',      label: 'Calendar Event',  category: 'calendar', emoji: '📅' },
  { value: 'geo',        label: 'Location',        category: 'location', emoji: '📍' },
  { value: 'googleplay', label: 'Google Play',     category: 'platform', emoji: '▶️' },
  { value: 'appstore',   label: 'App Store',       category: 'platform', emoji: '🍎' },
  { value: 'youtube',    label: 'YouTube',         category: 'platform', emoji: '▶️' },
  { value: 'girocode',   label: 'Girocode (EPC)',  category: 'payment',  emoji: '💶' },
  { value: 'wifi',       label: 'Wi-Fi',           category: 'other',    emoji: '📶' },
  { value: 'bookmark',   label: 'Bookmark',        category: 'other',    emoji: '🔖' },
]

const CATEGORY_GROUPS: { key: QrCategory; label: string }[] = [
  { key: 'basic',    label: 'Basic' },
  { key: 'contact',  label: 'Contact' },
  { key: 'comm',     label: 'Communication' },
  { key: 'calendar', label: 'Calendar' },
  { key: 'location', label: 'Location' },
  { key: 'platform', label: 'Platform' },
  { key: 'payment',  label: 'Payment' },
  { key: 'other',    label: 'Other' },
]

/* ─── Field definitions ──────────────────────────────────────────────────── */

interface Field {
  key: string
  label: string
  placeholder?: string
  type?: 'text' | 'textarea' | 'tel' | 'email' | 'url' | 'datetime-local' | 'number' | 'select' | 'checkbox'
  options?: { value: string; label: string }[]
  optional?: boolean
  hint?: string
}

const FIELDS: Record<string, Field[]> = {
  url: [
    { key: 'url', label: 'URL', type: 'url', placeholder: 'https://example.com' },
  ],
  text: [
    { key: 'text', label: 'Text content', type: 'textarea', placeholder: 'Enter your message…' },
  ],
  email: [
    { key: 'to',      label: 'To',      type: 'email',    placeholder: 'hello@example.com' },
    { key: 'subject', label: 'Subject', type: 'text',     placeholder: 'Hello there',   optional: true },
    { key: 'body',    label: 'Body',    type: 'textarea', placeholder: 'Message body…', optional: true },
  ],
  phone: [
    { key: 'phone', label: 'Phone number', type: 'tel', placeholder: '+1 234 567 8900' },
  ],
  sms: [
    { key: 'phone',   label: 'Phone number', type: 'tel',      placeholder: '+18005551212' },
    { key: 'message', label: 'Message',      type: 'textarea', placeholder: 'Pre-filled message…', optional: true },
  ],
  vcard: [
    { key: 'firstName', label: 'First name',   placeholder: 'Jane' },
    { key: 'lastName',  label: 'Last name',    placeholder: 'Doe',                     optional: true },
    { key: 'org',       label: 'Organization', placeholder: 'Acme Corp',               optional: true },
    { key: 'title',     label: 'Job title',    placeholder: 'Software Engineer',        optional: true },
    { key: 'phone',     label: 'Phone',        type: 'tel',   placeholder: '+1 234 567 8900', optional: true },
    { key: 'email',     label: 'Email',        type: 'email', placeholder: 'jane@example.com', optional: true },
    { key: 'address',   label: 'Address',      placeholder: '123 Main St, City',       optional: true },
    { key: 'website',   label: 'Website',      type: 'url',   placeholder: 'https://janedoe.com', optional: true },
  ],
  mecard: [
    { key: 'lastName',  label: 'Last name',  placeholder: 'Doe',             hint: 'Format: MECARD:N:Last,First;…;;' },
    { key: 'firstName', label: 'First name', placeholder: 'Jane',            optional: true },
    { key: 'phone',     label: 'Phone',      type: 'tel',   placeholder: '+12125551212', optional: true },
    { key: 'email',     label: 'Email',      type: 'email', placeholder: 'jane@example.com', optional: true },
    { key: 'address',   label: 'Address',    placeholder: '76 9th Avenue',   optional: true },
    { key: 'note',      label: 'Note',       placeholder: 'Optional note',   optional: true },
  ],
  bizcard: [
    { key: 'firstName', label: 'First name',  placeholder: 'Jane',             hint: 'NTT DoCoMo BIZCARD format' },
    { key: 'lastName',  label: 'Last name',   placeholder: 'Doe',              optional: true },
    { key: 'title',     label: 'Job title',   placeholder: 'Software Engineer', optional: true },
    { key: 'company',   label: 'Company',     placeholder: 'Google',            optional: true },
    { key: 'address',   label: 'Address',     placeholder: '76 9th Ave',        optional: true },
    { key: 'phone',     label: 'Phone',       type: 'tel',   placeholder: '+12125551212', optional: true },
    { key: 'email',     label: 'Email',       type: 'email', placeholder: 'jane@example.com', optional: true },
  ],
  event: [
    { key: 'summary',     label: 'Event title',  placeholder: 'Summer Vacation!' },
    { key: 'dtstart',     label: 'Start',         type: 'datetime-local' },
    { key: 'dtend',       label: 'End',           type: 'datetime-local', optional: true },
    { key: 'location',    label: 'Location',      placeholder: 'New York, NY', optional: true },
    { key: 'description', label: 'Description',   type: 'textarea', placeholder: 'Event details…', optional: true },
  ],
  geo: [
    { key: 'lat', label: 'Latitude',      type: 'number', placeholder: '40.71872',  hint: '−90 to 90' },
    { key: 'lng', label: 'Longitude',     type: 'number', placeholder: '-73.98905', hint: '−180 to 180' },
    { key: 'alt', label: 'Altitude (m)',  type: 'number', placeholder: '100',       optional: true },
  ],
  googleplay: [
    { key: 'packageId', label: 'Package ID', placeholder: 'com.spotify.music', hint: 'Generates: market://details?id=…' },
  ],
  appstore: [
    { key: 'url', label: 'App Store URL', type: 'url', placeholder: 'https://apps.apple.com/app/id1234567890' },
  ],
  youtube: [
    { key: 'url', label: 'YouTube URL', type: 'url', placeholder: 'https://youtu.be/dQw4w9WgXcQ' },
  ],
  girocode: [
    { key: 'bic',       label: 'BIC / SWIFT',      placeholder: 'BHBLDEHHXXX',          hint: 'EPC QR Code — SEPA credit transfers' },
    { key: 'name',      label: 'Beneficiary name',  placeholder: 'Franz Mustermann' },
    { key: 'iban',      label: 'IBAN',              placeholder: 'DE71110220330123456789' },
    { key: 'amount',    label: 'Amount (EUR)',       type: 'number', placeholder: '100.00',           optional: true },
    { key: 'reference', label: 'Reference',         placeholder: 'Invoice 2024-001',     optional: true },
    { key: 'info',      label: 'Remittance info',   placeholder: 'Thank you',            optional: true },
  ],
  wifi: [
    { key: 'ssid',       label: 'Network name (SSID)', placeholder: 'MyNetwork' },
    { key: 'password',   label: 'Password',            placeholder: 'password123', optional: true },
    { key: 'encryption', label: 'Security type',       type: 'select', options: [
      { value: 'WPA',    label: 'WPA / WPA2' },
      { value: 'WEP',    label: 'WEP' },
      { value: 'nopass', label: 'None (open network)' },
    ]},
    { key: 'hidden', label: 'Hidden network (SSID not broadcast)', type: 'checkbox' },
  ],
  bookmark: [
    { key: 'title', label: 'Page title', placeholder: 'Google',                    hint: 'MEBKM format (NTT DoCoMo bookmark)' },
    { key: 'url',   label: 'URL',        type: 'url', placeholder: 'https://www.google.com' },
  ],
}

/* ─── QR text builders ───────────────────────────────────────────────────── */

function toIcsDate(dt: string) {
  // "2024-01-15T14:30" → "20240115T143000Z"
  return dt.replace(/[-:]/g, '').slice(0, 13) + '00Z'
}

function buildQrText(type: string, fields: Record<string, string>): string {
  const f = (k: string) => fields[k] || ''

  switch (type) {
    case 'url':   return f('url')
    case 'text':  return f('text')

    case 'email': {
      let uri = `mailto:${f('to')}`
      const params: string[] = []
      if (f('subject')) params.push(`subject=${encodeURIComponent(f('subject'))}`)
      if (f('body'))    params.push(`body=${encodeURIComponent(f('body'))}`)
      if (params.length) uri += '?' + params.join('&')
      return uri
    }

    case 'phone': return `tel:${f('phone')}`

    case 'sms': {
      const base = `sms:${f('phone')}`
      return f('message') ? `${base}?body=${encodeURIComponent(f('message'))}` : base
    }

    case 'vcard': {
      const lines = ['BEGIN:VCARD', 'VERSION:3.0']
      lines.push(`FN:${[f('firstName'), f('lastName')].filter(Boolean).join(' ')}`)
      lines.push(`N:${f('lastName')};${f('firstName')};;;`)
      if (f('org'))     lines.push(`ORG:${f('org')}`)
      if (f('title'))   lines.push(`TITLE:${f('title')}`)
      if (f('phone'))   lines.push(`TEL:${f('phone')}`)
      if (f('email'))   lines.push(`EMAIL:${f('email')}`)
      if (f('address')) lines.push(`ADR:;;${f('address')};;;;`)
      if (f('website')) lines.push(`URL:${f('website')}`)
      lines.push('END:VCARD')
      return lines.join('\n')
    }

    case 'mecard': {
      let s = `MECARD:N:${f('lastName')}${f('firstName') ? ',' + f('firstName') : ''};`
      if (f('phone'))   s += `TEL:${f('phone')};`
      if (f('email'))   s += `EMAIL:${f('email')};`
      if (f('address')) s += `ADR:${f('address')};`
      if (f('note'))    s += `NOTE:${f('note')};`
      return s + ';'
    }

    case 'bizcard': {
      let s = `BIZCARD:N:${f('firstName')};`
      if (f('lastName')) s += `X:${f('lastName')};`
      if (f('title'))    s += `T:${f('title')};`
      if (f('company'))  s += `C:${f('company')};`
      if (f('address'))  s += `A:${f('address')};`
      if (f('phone'))    s += `B:${f('phone')};`
      if (f('email'))    s += `E:${f('email')};`
      return s + ';'
    }

    case 'event': {
      const lines = ['BEGIN:VEVENT']
      if (f('summary'))     lines.push(`SUMMARY:${f('summary')}`)
      if (f('dtstart'))     lines.push(`DTSTART:${toIcsDate(f('dtstart'))}`)
      if (f('dtend'))       lines.push(`DTEND:${toIcsDate(f('dtend'))}`)
      if (f('location'))    lines.push(`LOCATION:${f('location')}`)
      if (f('description')) lines.push(`DESCRIPTION:${f('description')}`)
      lines.push('END:VEVENT')
      return lines.join('\n')
    }

    case 'geo': {
      let s = `geo:${f('lat')},${f('lng')}`
      if (f('alt')) s += `,${f('alt')}`
      return s
    }

    case 'googleplay': return `market://details?id=${f('packageId')}`
    case 'appstore':   return f('url')
    case 'youtube':    return f('url')

    case 'girocode': {
      const amount = f('amount') ? `EUR${parseFloat(f('amount')).toFixed(2)}` : ''
      return ['BCD', '002', '1', 'SCT', f('bic'), f('name'), f('iban'), amount, '', f('reference'), f('info')].join('\n')
    }

    case 'wifi': {
      const enc    = f('encryption') || 'WPA'
      const hidden = f('hidden') === 'true' ? ';H:true' : ''
      return `WIFI:T:${enc};S:${f('ssid')};P:${f('password')}${hidden};;`
    }

    case 'bookmark': return `MEBKM:TITLE:${f('title')};URL:${f('url')};;`

    default: return ''
  }
}

/* ─── Error level selector ───────────────────────────────────────────────── */

const ERROR_LEVELS: { value: ErrorLevel; label: string; desc: string }[] = [
  { value: 'L', label: 'L', desc: '7% recovery' },
  { value: 'M', label: 'M', desc: '15% recovery' },
  { value: 'Q', label: 'Q', desc: '25% recovery' },
  { value: 'H', label: 'H', desc: '30% recovery' },
]

const COLOR_PRESETS = [
  { fg: '#000000', bg: '#ffffff', label: 'Classic' },
  { fg: '#1e40af', bg: '#eff6ff', label: 'Blue' },
  { fg: '#15803d', bg: '#f0fdf4', label: 'Green' },
  { fg: '#7c3aed', bg: '#f5f3ff', label: 'Purple' },
  { fg: '#ffffff', bg: '#1e293b', label: 'Dark' },
]

/* ─── Page ───────────────────────────────────────────────────────────────── */

interface Props { onHome: () => void }

export default function QrPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [qrType, setQrType] = useState('url')
  const [formFields, setFormFields] = useState<Record<string, string>>({
    url: 'https://devmagicbox.dev',
    encryption: 'WPA',
  })
  const [showRaw, setShowRaw] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)

  const {
    setText, options, updateOption, resetOptions,
    logo, setLogo, logoAutoUpgraded,
    dataUrl, error, downloadPng, downloadSvg,
  } = useQr()

  const qrText = buildQrText(qrType, formFields)

  useEffect(() => { setText(qrText) }, [qrText, setText])

  const setField = (key: string, value: string) =>
    setFormFields(prev => ({ ...prev, [key]: value }))

  const handleReset = () => {
    setQrType('url')
    setFormFields({ url: 'https://devmagicbox.dev', encryption: 'WPA' })
    resetOptions()
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setLogo(reader.result as string)
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  const currentFields = FIELDS[qrType] ?? []

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <QrToolbar
          darkMode={darkMode}
          onHome={onHome}
          onDownloadPng={downloadPng}
          onDownloadSvg={downloadSvg}
          onReset={handleReset}
          onToggleDark={() => setDarkMode(d => !d)}
          hasOutput={!!dataUrl}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* ── Left panel ─────────────────────────────────────── */}
          <div className="w-full md:w-[440px] md:shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-y-auto">

            {/* Type selector */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">QR Type</p>
              <div className="space-y-2.5">
                {CATEGORY_GROUPS.map(cat => {
                  const catTypes = TYPES.filter(t => t.category === cat.key)
                  if (!catTypes.length) return null
                  return (
                    <div key={cat.key}>
                      <p className="text-[10px] text-slate-400 dark:text-slate-600 uppercase tracking-wider mb-1">{cat.label}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {catTypes.map(t => (
                          <button
                            key={t.value}
                            onClick={() => setQrType(t.value)}
                            className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                              qrType === t.value
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-medium'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            {t.emoji} {t.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Dynamic form */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Content</p>
              <div className="space-y-3">
                {currentFields.map(field => (
                  <FieldRow key={field.key} field={field} value={formFields[field.key] || ''} onChange={v => setField(field.key, v)} />
                ))}
              </div>

              {/* Raw text preview */}
              <button
                onClick={() => setShowRaw(r => !r)}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 mt-4 transition-colors"
              >
                <svg className={`w-3 h-3 transition-transform ${showRaw ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
                Generated QR text
              </button>
              {showRaw && (
                <pre className="mt-2 text-[11px] font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-3 overflow-x-auto text-slate-600 dark:text-slate-400 whitespace-pre-wrap break-all leading-relaxed">
                  {qrText || '(empty)'}
                </pre>
              )}
            </div>

            {/* Error correction */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Error Correction</p>
              {logoAutoUpgraded && (
                <p className="text-xs text-amber-600 dark:text-amber-400 mb-2">
                  Auto-upgraded to H for logo scanability
                </p>
              )}
              <div className="grid grid-cols-4 gap-1.5">
                {ERROR_LEVELS.map(lvl => (
                  <button
                    key={lvl.value}
                    onClick={() => updateOption('errorLevel', lvl.value)}
                    className={`py-2 rounded-lg border text-xs text-center transition-colors ${
                      options.errorLevel === lvl.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600'
                    }`}
                  >
                    <div className="font-bold">{lvl.label}</div>
                    <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{lvl.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Size & Margin */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Size & Margin</p>
              <div className="space-y-4">
                <RangeRow label="Size" value={options.size} unit="px" min={100} max={800} step={50}
                  onChange={v => updateOption('size', v)} />
                <RangeRow label="Quiet zone" value={options.margin} unit="modules" min={0} max={10} step={1}
                  onChange={v => updateOption('margin', v)} />
              </div>
            </div>

            {/* Colors */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Colors</p>
              <div className="space-y-3 mb-3">
                <ColorRow label="Foreground" value={options.darkColor} onChange={v => updateOption('darkColor', v)} />
                <ColorRow label="Background" value={options.lightColor} onChange={v => updateOption('lightColor', v)} />
              </div>
              <div className="flex gap-2">
                {COLOR_PRESETS.map(p => (
                  <button
                    key={p.label}
                    onClick={() => { updateOption('darkColor', p.fg); updateOption('lightColor', p.bg) }}
                    title={p.label}
                    className="w-7 h-7 rounded-md border-2 border-white dark:border-slate-700 shadow-sm hover:scale-110 transition-transform"
                    style={{ background: `linear-gradient(135deg, ${p.fg} 50%, ${p.bg} 50%)` }}
                  />
                ))}
              </div>
            </div>

            {/* Logo / Center image */}
            <div className="p-5">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">Center Logo</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-3">PNG, JPG, or SVG — composited on the QR image</p>

              {logo ? (
                <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                  <img src={logo} alt="Logo preview" className="w-12 h-12 object-contain rounded-lg bg-white border border-slate-200" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-200 font-medium">Logo uploaded</p>
                    <p className="text-xs text-slate-400 mt-0.5">22% of QR size, centered</p>
                    {logoAutoUpgraded && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 mt-0.5">Error correction auto-set to H</p>
                    )}
                  </div>
                  <button
                    onClick={() => setLogo(null)}
                    className="text-xs text-red-500 hover:text-red-600 shrink-0 font-medium"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full py-4 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-sm text-slate-400 hover:border-indigo-400 hover:text-indigo-500 dark:hover:border-indigo-500 dark:hover:text-indigo-400 transition-colors flex flex-col items-center gap-1"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                  </svg>
                  <span>Upload logo image</span>
                </button>
              )}
              <input ref={logoInputRef} type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" className="hidden" onChange={handleLogoUpload} />
            </div>
          </div>

          {/* ── Right panel: QR preview ─────────────────────── */}
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 p-4 sm:p-10 min-h-64">
            {error ? (
              <div className="flex flex-col items-center gap-3 text-center max-w-xs">
                <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/40 flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">Generation failed</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{error}</p>
              </div>

            ) : !qrText.trim() ? (
              <div className="flex flex-col items-center gap-3 text-center text-slate-400 dark:text-slate-500">
                <svg className="w-16 h-16 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z" />
                </svg>
                <p className="text-sm">Fill in the form to generate a QR code</p>
              </div>

            ) : (
              <div className="flex flex-col items-center gap-6">
                <div
                  className="rounded-2xl shadow-2xl overflow-hidden"
                  style={{ background: options.lightColor, padding: 16 }}
                >
                  {dataUrl && (
                    <img
                      src={dataUrl}
                      alt="QR Code"
                      style={{ display: 'block', width: Math.min(options.size, 380), height: Math.min(options.size, 380) }}
                    />
                  )}
                </div>

                <div className="flex gap-2 flex-wrap justify-center">
                  <Chip label="Type" value={TYPES.find(t => t.value === qrType)?.label ?? qrType} />
                  <Chip label="Error correction" value={options.errorLevel} />
                  <Chip label="Size" value={`${options.size}px`} />
                  {logo && <Chip label="Logo" value="embedded" accent />}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={downloadPng}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow"
                  >
                    <DownloadIcon /> Download PNG
                  </button>
                  <button
                    onClick={downloadSvg}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-sm font-semibold border border-slate-200 dark:border-slate-600 transition-colors shadow"
                  >
                    <DownloadIcon /> Download SVG
                  </button>
                </div>
                {logo && (
                  <p className="text-xs text-slate-400 dark:text-slate-500">SVG download does not include the center logo</p>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

/* ─── Sub-components ─────────────────────────────────────────────────────── */

function FieldRow({ field, value, onChange }: { field: Field; value: string; onChange: (v: string) => void }) {
  const inputClass = "w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/40 placeholder:text-slate-400 placeholder:font-sans"

  if (field.type === 'checkbox') {
    return (
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={value === 'true'}
          onChange={e => onChange(e.target.checked ? 'true' : 'false')}
          className="accent-indigo-500 w-4 h-4 rounded"
        />
        <span className="text-sm text-slate-600 dark:text-slate-300">{field.label}</span>
      </label>
    )
  }

  return (
    <div>
      <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
        {field.label}
        {field.optional && <span className="ml-1 text-slate-400 dark:text-slate-500">(optional)</span>}
      </label>

      {field.type === 'textarea' ? (
        <textarea rows={3} value={value} onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder} className={`${inputClass} resize-none`} />
      ) : field.type === 'select' ? (
        <select value={value || field.options?.[0]?.value || ''}
          onChange={e => onChange(e.target.value)}
          className={inputClass.replace('font-mono', '')}>
          {field.options?.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ) : (
        <input type={field.type || 'text'} value={value} onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder} className={inputClass} />
      )}

      {field.hint && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{field.hint}</p>}
    </div>
  )
}

function RangeRow({ label, value, unit, min, max, step, onChange }: {
  label: string; value: number; unit: string; min: number; max: number; step: number; onChange: (v: number) => void
}) {
  return (
    <div>
      <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
        <span>{label}</span>
        <span className="font-mono">{value} {unit}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))} className="w-full accent-indigo-500" />
      <div className="flex justify-between text-[10px] text-slate-400 mt-0.5">
        <span>{min}</span><span>{max}</span>
      </div>
    </div>
  )
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-600 dark:text-slate-300">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-slate-400">{value}</span>
        <input type="color" value={value} onChange={e => onChange(e.target.value)}
          className="w-8 h-8 rounded cursor-pointer border border-slate-200 dark:border-slate-700 bg-transparent" />
      </div>
    </div>
  )
}

function Chip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`flex flex-col items-center px-3 py-1.5 rounded-lg border shadow-sm ${
      accent
        ? 'bg-indigo-50 dark:bg-indigo-900/40 border-indigo-200 dark:border-indigo-700'
        : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600'
    }`}>
      <span className="text-[10px] text-slate-400 uppercase tracking-wider">{label}</span>
      <span className={`text-xs font-semibold mt-0.5 ${accent ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-200'}`}>
        {value}
      </span>
    </div>
  )
}

const DownloadIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
)
