import { useState } from 'react'
import { useColorConverter } from '../hooks/useColorConverter'
import ColorConverterToolbar from '../components/ColorConverterToolbar'

interface Props { onHome: () => void }

export default function ColorConverterPage({ onHome }: Props) {
  const [darkMode,  setDarkMode]  = useState(false)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const { hex, hexText, setHex, setFromPicker, setFromRgb, rgb, hsl, hsv, cmyk } = useColorConverter()

  const copy = async (text: string, key: string) => {
    try { await navigator.clipboard.writeText(text); setCopiedKey(key); setTimeout(() => setCopiedKey(null), 1500) }
    catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <ColorConverterToolbar
          darkMode={darkMode}
          hex={hex}
          onHome={onHome}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — picker + color preview */}
          <div className="w-full md:w-72 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col">

            {/* Color preview */}
            <div className="shrink-0 relative overflow-hidden" style={{ height: 200, background: hex }}>
              <div className="absolute inset-0 flex items-end p-4">
                <span className="font-mono text-sm font-bold px-2 py-1 rounded-md"
                  style={{ background: 'rgba(0,0,0,0.4)', color: 'white', backdropFilter: 'blur(4px)' }}>
                  {hex}
                </span>
              </div>
            </div>

            <div className="p-5 flex flex-col gap-5 overflow-y-auto">

              {/* Native color picker */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">Color Picker</label>
                <input
                  type="color"
                  value={hex.length === 7 ? hex : '#3B82F6'}
                  onChange={e => setFromPicker(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                />
              </div>

              {/* HEX input */}
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">HEX</label>
                <input
                  type="text"
                  value={hexText}
                  onChange={e => setHex(e.target.value)}
                  placeholder="#3B82F6"
                  maxLength={7}
                  className="w-full px-3 py-2 font-mono text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-pink-400 dark:focus:border-pink-500 transition-colors"
                />
              </div>

              {/* RGB sliders */}
              {rgb && (
                <div>
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">RGB Sliders</label>
                  <div className="flex flex-col gap-2">
                    {(['r', 'g', 'b'] as const).map((ch, idx) => {
                      const colors = ['#ef4444', '#22c55e', '#3b82f6']
                      return (
                        <div key={ch} className="flex items-center gap-2">
                          <span className="text-[11px] font-bold w-3" style={{ color: colors[idx] }}>{ch.toUpperCase()}</span>
                          <input
                            type="range" min={0} max={255}
                            value={rgb[ch]}
                            onChange={e => setFromRgb(
                              ch === 'r' ? +e.target.value : rgb.r,
                              ch === 'g' ? +e.target.value : rgb.g,
                              ch === 'b' ? +e.target.value : rgb.b,
                            )}
                            className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer"
                            style={{ accentColor: colors[idx] }}
                          />
                          <span className="text-[11px] font-mono text-slate-500 w-7 text-right tabular-nums">{rgb[ch]}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right — all formats */}
          <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/60">
            <div className="p-5 flex flex-col gap-4 max-w-2xl">

              {/* HEX */}
              <FormatCard label="HEX" color="#f472b6">
                <FormatRow label="HEX" value={hex} onCopy={() => copy(hex, 'hex')} copied={copiedKey === 'hex'} />
              </FormatCard>

              {/* RGB */}
              {rgb && (
                <FormatCard label="RGB" color="#818cf8">
                  <FormatRow label="rgb()"    value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`}                       onCopy={() => copy(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'rgb')}       copied={copiedKey === 'rgb'} />
                  <FormatRow label="R"        value={String(rgb.r)}    onCopy={() => copy(String(rgb.r), 'r')}   copied={copiedKey === 'r'} />
                  <FormatRow label="G"        value={String(rgb.g)}    onCopy={() => copy(String(rgb.g), 'g')}   copied={copiedKey === 'g'} />
                  <FormatRow label="B"        value={String(rgb.b)}    onCopy={() => copy(String(rgb.b), 'b')}   copied={copiedKey === 'b'} />
                </FormatCard>
              )}

              {/* HSL */}
              {hsl && (
                <FormatCard label="HSL" color="#34d399">
                  <FormatRow label="hsl()"    value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`}                    onCopy={() => copy(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'hsl')}    copied={copiedKey === 'hsl'} />
                  <FormatRow label="H"        value={`${hsl.h}deg`}    onCopy={() => copy(`${hsl.h}`, 'hh')}    copied={copiedKey === 'hh'} />
                  <FormatRow label="S"        value={`${hsl.s}%`}      onCopy={() => copy(`${hsl.s}`, 'hs')}    copied={copiedKey === 'hs'} />
                  <FormatRow label="L"        value={`${hsl.l}%`}      onCopy={() => copy(`${hsl.l}`, 'hl')}    copied={copiedKey === 'hl'} />
                </FormatCard>
              )}

              {/* HSV */}
              {hsv && (
                <FormatCard label="HSV / HSB" color="#fbbf24">
                  <FormatRow label="hsv()"    value={`hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`}                    onCopy={() => copy(`hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`, 'hsv')}    copied={copiedKey === 'hsv'} />
                  <FormatRow label="H"        value={`${hsv.h}deg`}    onCopy={() => copy(`${hsv.h}`, 'hvh')}   copied={copiedKey === 'hvh'} />
                  <FormatRow label="S"        value={`${hsv.s}%`}      onCopy={() => copy(`${hsv.s}`, 'hvs')}   copied={copiedKey === 'hvs'} />
                  <FormatRow label="V"        value={`${hsv.v}%`}      onCopy={() => copy(`${hsv.v}`, 'hvv')}   copied={copiedKey === 'hvv'} />
                </FormatCard>
              )}

              {/* CMYK */}
              {cmyk && (
                <FormatCard label="CMYK" color="#f87171">
                  <FormatRow label="cmyk()"   value={`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`}   onCopy={() => copy(`cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`, 'cmyk')} copied={copiedKey === 'cmyk'} />
                  <FormatRow label="C"        value={`${cmyk.c}%`}     onCopy={() => copy(`${cmyk.c}`, 'cc')}   copied={copiedKey === 'cc'} />
                  <FormatRow label="M"        value={`${cmyk.m}%`}     onCopy={() => copy(`${cmyk.m}`, 'cm')}   copied={copiedKey === 'cm'} />
                  <FormatRow label="Y"        value={`${cmyk.y}%`}     onCopy={() => copy(`${cmyk.y}`, 'cy')}   copied={copiedKey === 'cy'} />
                  <FormatRow label="K"        value={`${cmyk.k}%`}     onCopy={() => copy(`${cmyk.k}`, 'ck')}   copied={copiedKey === 'ck'} />
                </FormatCard>
              )}

              {/* Quick palette */}
              <div>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">Quick Palette</p>
                <div className="flex flex-wrap gap-2">
                  {['#EF4444','#F97316','#EAB308','#22C55E','#3B82F6','#8B5CF6','#EC4899','#14B8A6','#F59E0B','#6366F1','#000000','#FFFFFF'].map(c => (
                    <button key={c} onClick={() => { setFromPicker(c) }}
                      title={c}
                      className="w-8 h-8 rounded-lg border-2 border-white/20 hover:scale-110 transition-transform"
                      style={{ background: c }} />
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function FormatCard({ label, color, children }: { label: string; color: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
        <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color }}>{label}</span>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-700">{children}</div>
    </div>
  )
}

function FormatRow({ label, value, onCopy, copied }: { label: string; value: string; onCopy: () => void; copied: boolean }) {
  return (
    <div className="flex items-center gap-3 px-4 py-2">
      <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 w-14 shrink-0">{label}</span>
      <span className="flex-1 font-mono text-sm text-slate-800 dark:text-slate-100 select-all">{value}</span>
      <button onClick={onCopy} className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0"
        style={{ color: copied ? '#22c55e' : undefined }}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </button>
    </div>
  )
}

const icon = (d: string) => (
  <svg width={13} height={13} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')
