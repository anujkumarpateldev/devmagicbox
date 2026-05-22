import { useState } from 'react'
import { useUaParser, UA_SAMPLES } from '../hooks/useUaParser'
import { useIpGeo } from '../hooks/useIpGeo'
import UaParserToolbar from '../components/UaParserToolbar'

interface Props { onHome: () => void }

const UA_SECTIONS = [
  { key: 'browser', label: 'Browser',  color: '#818cf8', fields: ['name', 'version', 'major'] },
  { key: 'os',      label: 'OS',       color: '#34d399', fields: ['name', 'version'] },
  { key: 'device',  label: 'Device',   color: '#fbbf24', fields: ['vendor', 'model', 'type'] },
  { key: 'engine',  label: 'Engine',   color: '#f87171', fields: ['name', 'version'] },
  { key: 'cpu',     label: 'CPU',      color: '#c084fc', fields: ['architecture'] },
] as const

export default function UaParserPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copiedIp, setCopiedIp] = useState(false)
  const { ua, setUa, result, loadCurrent } = useUaParser()
  const { data: geo, loading: geoLoading, error: geoError } = useIpGeo()

  const copyIp = async () => {
    if (!geo?.ip) return
    try {
      await navigator.clipboard.writeText(geo.ip)
      setCopiedIp(true)
      setTimeout(() => setCopiedIp(false), 1500)
    } catch { /* denied */ }
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <UaParserToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={() => setUa('')}
          onLoadCurrent={loadCurrent}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* Left — input + samples */}
          <div className="w-full md:w-96 md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col overflow-y-auto">
            <div className="p-5 flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                  User-Agent String
                </label>
                <textarea
                  value={ua}
                  onChange={e => setUa(e.target.value)}
                  rows={5}
                  spellCheck={false}
                  className="w-full px-3 py-2 font-mono text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400 dark:focus:border-violet-500 transition-colors resize-none leading-relaxed"
                  placeholder="Paste a User-Agent string..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                  Presets
                </label>
                <div className="flex flex-col gap-1.5">
                  {UA_SAMPLES.map(s => (
                    <button key={s.label} onClick={() => setUa(s.ua)}
                      className="text-left px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-violet-300 dark:hover:border-violet-600 transition-colors">
                      <span className="font-semibold">{s.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right — results */}
          <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-900/60">
            <div className="p-5 flex flex-col gap-6 max-w-5xl">

              {/* ── IP & Geolocation section ── */}
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-white/60">Your IP &amp; Location</p>
                  <div className="flex-1 h-px bg-white/10" />
                  {geoLoading && <span className="text-[11px] text-white/30 animate-pulse">Fetching…</span>}
                </div>

                {geoError ? (
                  <div className="px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/40 text-xs text-red-600 dark:text-red-400">
                    Could not fetch location data: {geoError}
                  </div>
                ) : geoLoading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="h-24 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 animate-pulse" />
                    ))}
                  </div>
                ) : geo ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {/* IP Address */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <p className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: '#60a5fa' }}>IP Address</p>
                      <div className="flex items-center gap-2">
                        <p className="font-mono text-base font-bold text-slate-800 dark:text-slate-100 flex-1">{geo.ip}</p>
                        <button onClick={copyIp} title="Copy IP"
                          className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                          style={{ color: copiedIp ? '#22c55e' : undefined }}>
                          {copiedIp ? <CheckIcon /> : <CopyIcon />}
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{geo.type}</p>
                    </div>

                    {/* Location */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <p className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: '#34d399' }}>Location</p>
                      <div className="flex flex-col gap-1.5">
                        <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                          {geo.flag?.emoji && <span className="text-base">{geo.flag.emoji}</span>}
                          {geo.country}
                          {geo.country_code && (
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-700 px-1 rounded">{geo.country_code}</span>
                          )}
                        </p>
                        {geo.region && <p className="text-xs text-slate-500 dark:text-slate-400">{geo.region}</p>}
                        {geo.city && <p className="text-xs text-slate-500 dark:text-slate-400">{geo.city}{geo.postal ? ` · ${geo.postal}` : ''}</p>}
                        {geo.continent && <p className="text-[11px] text-slate-400 dark:text-slate-500">{geo.continent}</p>}
                      </div>
                    </div>

                    {/* Coordinates + Map */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <p className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: '#fbbf24' }}>Coordinates</p>
                      <div className="flex flex-col gap-1.5">
                        <div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500">Latitude</p>
                          <p className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">{geo.latitude.toFixed(4)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500">Longitude</p>
                          <p className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-100">{geo.longitude.toFixed(4)}</p>
                        </div>
                        <a
                          href={`https://www.openstreetmap.org/?mlat=${geo.latitude}&mlon=${geo.longitude}&zoom=12`}
                          target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-indigo-500 dark:text-indigo-400 hover:underline mt-1">
                          <MapIcon /> View on map
                        </a>
                      </div>
                    </div>

                    {/* Network + Timezone */}
                    <div className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <p className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: '#c084fc' }}>Network &amp; Time</p>
                      <div className="flex flex-col gap-1.5">
                        {geo.connection?.isp && (
                          <div>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500">ISP</p>
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 break-words">{geo.connection.isp}</p>
                          </div>
                        )}
                        {geo.connection?.org && geo.connection.org !== geo.connection.isp && (
                          <div>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500">Org</p>
                            <p className="text-xs text-slate-600 dark:text-slate-400 break-words">{geo.connection.org}</p>
                          </div>
                        )}
                        {geo.timezone?.id && (
                          <div>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500">Timezone</p>
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">{geo.timezone.id}</p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500">UTC{geo.timezone.utc}</p>
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                ) : null}
              </div>

              {/* ── UA Parser section ── */}
              {result && (
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-white/60">Browser &amp; Device</p>
                    <div className="flex-1 h-px bg-white/10" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {UA_SECTIONS.map(section => {
                      const data = result[section.key] as unknown as Record<string, string | undefined>
                      const hasData = section.fields.some(f => data?.[f])
                      return (
                        <div key={section.key}
                          className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                          <p className="text-[11px] font-bold uppercase tracking-wider mb-3" style={{ color: section.color }}>
                            {section.label}
                          </p>
                          {hasData ? (
                            <div className="flex flex-col gap-2">
                              {section.fields.map(field => {
                                const val = data?.[field]
                                return val ? (
                                  <div key={field}>
                                    <p className="text-[10px] text-slate-400 dark:text-slate-500 capitalize">{field}</p>
                                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{val}</p>
                                  </div>
                                ) : null
                              })}
                            </div>
                          ) : (
                            <p className="text-sm text-slate-400 dark:text-slate-500 italic">Not detected</p>
                          )}
                        </div>
                      )
                    })}

                    {/* Raw UA */}
                    <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                      <p className="text-[11px] font-bold uppercase tracking-wider mb-2 text-slate-400">Raw UA String</p>
                      <p className="font-mono text-xs text-slate-600 dark:text-slate-400 break-all leading-relaxed">{result.ua}</p>
                    </div>
                  </div>
                </div>
              )}

              {!result && !geoLoading && (
                <div className="flex items-center justify-center py-16 text-sm text-slate-400 dark:text-slate-500">
                  Enter a User-Agent string on the left to parse it
                </div>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

const icon = (d: string, size = 13) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const CopyIcon  = () => icon('M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z')
const CheckIcon = () => icon('M5 13l4 4L19 7')
const MapIcon   = () => icon('M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6-10l6-3m0 13l5.447 2.724A1 1 0 0021 18.382V7.618a1 1 0 00-1.447-.894L15 10m0 3V7', 11)
