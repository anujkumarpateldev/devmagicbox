import { useState } from 'react'
import { useBaseConverter, type NumBase } from '../hooks/useBaseConverter'
import BaseConverterToolbar from '../components/BaseConverterToolbar'

interface Props { onHome: () => void }

const BASES: { key: NumBase; label: string; prefix: string }[] = [
  { key: 'dec', label: 'Decimal',     prefix: ''    },
  { key: 'hex', label: 'Hexadecimal', prefix: '0x'  },
  { key: 'bin', label: 'Binary',      prefix: '0b'  },
  { key: 'oct', label: 'Octal',       prefix: '0o'  },
]

const OUTPUT_BASES = [
  { key: 'decimal', label: 'Decimal (base 10)', color: '#818cf8' },
  { key: 'hex',     label: 'Hex (base 16)',      color: '#34d399' },
  { key: 'binary',  label: 'Binary (base 2)',    color: '#fbbf24' },
  { key: 'octal',   label: 'Octal (base 8)',     color: '#f87171' },
] as const

export default function BaseConverterPage({ onHome }: Props) {
  const [darkMode,    setDarkMode]    = useState(false)
  const [copiedKey,   setCopiedKey]   = useState<string | null>(null)
  const [copiedHex,   setCopiedHex]   = useState(false)
  const [copiedStr,   setCopiedStr]   = useState(false)

  const {
    numInput, setNumInput, numBase, setNumBase, conversion,
    strInput, setStrInput, strToHex,
    hexInput, setHexInput, hexToStr,
  } = useBaseConverter()

  const copy = async (text: string, key: string) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <BaseConverterToolbar
          darkMode={darkMode}
          onHome={onHome}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — number converter */}
          <div className="w-full md:w-1/2 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">
            <div className="p-5 flex flex-col gap-5">

              {/* Input */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Number Input</p>
                <div className="flex gap-2 flex-wrap mb-3">
                  {BASES.map(b => (
                    <button key={b.key} onClick={() => setNumBase(b.key)}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        numBase === b.key
                          ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}>
                      {b.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={numInput}
                  onChange={e => setNumInput(e.target.value)}
                  placeholder={`Enter ${BASES.find(b => b.key === numBase)?.label.toLowerCase()} number...`}
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-yellow-400 dark:focus:border-yellow-500 transition-colors"
                />
              </div>

              {/* Output grid */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Conversions</p>
                {conversion ? (
                  <div className="flex flex-col gap-2">
                    {OUTPUT_BASES.map(ob => {
                      const val = conversion[ob.key]
                      return (
                        <div key={ob.key}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wider mb-0.5" style={{ color: ob.color }}>
                              {ob.label}
                            </p>
                            <p className="font-mono text-sm text-slate-800 dark:text-slate-100 break-all select-all">{val}</p>
                          </div>
                          <button
                            onClick={() => copy(val, ob.key)}
                            className="shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                            style={{ color: copiedKey === ob.key ? '#22c55e' : undefined }}>
                            {copiedKey === ob.key ? <CheckIcon /> : <CopyIcon />}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-slate-400 dark:text-slate-500">Enter a valid number above.</p>
                )}
              </div>

            </div>
          </div>

          {/* Right — string / byte encoding */}
          <div className="w-full md:w-1/2 flex flex-col bg-slate-50 dark:bg-slate-900/60 overflow-y-auto">
            <div className="p-5 flex flex-col gap-6">

              {/* Text -> Hex */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Text <span className="text-slate-400 dark:text-slate-600 font-normal">to</span> Hex Bytes
                </p>
                <textarea
                  value={strInput}
                  onChange={e => setStrInput(e.target.value)}
                  rows={3}
                  placeholder="Enter text..."
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-yellow-400 dark:focus:border-yellow-500 transition-colors resize-none"
                />
                <div className="relative mt-2">
                  <div className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 break-all leading-relaxed min-h-[3rem]">
                    {strToHex || <span className="text-slate-300 dark:text-slate-600">Hex output</span>}
                  </div>
                  {strToHex && (
                    <button
                      onClick={async () => {
                        await navigator.clipboard.writeText(strToHex)
                        setCopiedHex(true)
                        setTimeout(() => setCopiedHex(false), 1500)
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      style={{ color: copiedHex ? '#22c55e' : undefined }}>
                      {copiedHex ? <CheckIcon /> : <CopyIcon />}
                    </button>
                  )}
                </div>
              </div>

              {/* Hex -> Text */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                  Hex Bytes <span className="text-slate-400 dark:text-slate-600 font-normal">to</span> Text
                </p>
                <textarea
                  value={hexInput}
                  onChange={e => setHexInput(e.target.value)}
                  rows={3}
                  placeholder="Enter hex bytes (e.g. 48 65 6C 6C 6F)..."
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-yellow-400 dark:focus:border-yellow-500 transition-colors resize-none"
                />
                <div className="relative mt-2">
                  <div className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 min-h-[3rem] break-all leading-relaxed">
                    {hexToStr || <span className="text-slate-300 dark:text-slate-600">Decoded text</span>}
                  </div>
                  {hexToStr && (
                    <button
                      onClick={async () => {
                        await navigator.clipboard.writeText(hexToStr)
                        setCopiedStr(true)
                        setTimeout(() => setCopiedStr(false), 1500)
                      }}
                      className="absolute top-2 right-2 p-1.5 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                      style={{ color: copiedStr ? '#22c55e' : undefined }}>
                      {copiedStr ? <CheckIcon /> : <CopyIcon />}
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

const icon = (d: string) => (
  <svg width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')
