import { useState, useMemo } from 'react'
import SubnetToolbar from '../components/SubnetToolbar'
import { parseSubnet, splitSubnet, type IPv4Result, type IPv6Result, type SubnetEntry } from '../hooks/useSubnet'

/* ─── Presets ────────────────────────────────────────────────────────────── */

const PRESETS_V4 = [
  { label: '10.0.0.0/8',       value: '10.0.0.0/8' },
  { label: '172.16.0.0/12',    value: '172.16.0.0/12' },
  { label: '192.168.0.0/16',   value: '192.168.0.0/16' },
  { label: '192.168.1.0/24',   value: '192.168.1.0/24' },
  { label: '10.0.1.128/26',    value: '10.0.1.128/26' },
  { label: '0.0.0.0/0',        value: '0.0.0.0/0' },
]

const PRESETS_V6 = [
  { label: '::1/128',           value: '::1/128' },
  { label: 'fe80::1/10',        value: 'fe80::1/10' },
  { label: '2001:db8::/32',     value: '2001:db8::/32' },
  { label: 'fc00::/7',          value: 'fc00::/7' },
]

interface Props { onHome: () => void }

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default function SubnetPage({ onHome }: Props) {
  const [darkMode, setDarkMode]   = useState(false)
  const [input, setInput]         = useState('192.168.1.100/24')
  const [splitPrefix, setSplitPrefix] = useState(26)

  const result = useMemo(() => parseSubnet(input), [input])

  const splitEntries: SubnetEntry[] | null = useMemo(() => {
    if (result.version !== 4) return null
    return splitSubnet(result as IPv4Result, splitPrefix)
  }, [result, splitPrefix])

  const clear = () => setInput('')

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <SubnetToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={clear}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex-1">
          <div className="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-8">

            {/* ── Input ─────────────────────────────────────── */}
            <section>
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                IP Address / CIDR
              </label>
              <div className="flex gap-3">
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  spellCheck={false}
                  placeholder="e.g. 192.168.1.0/24  or  2001:db8::/32"
                  className="flex-1 font-mono text-base px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-500/40 placeholder:text-slate-400 placeholder:font-sans placeholder:text-sm"
                />
              </div>
              {/* Presets */}
              <div className="flex flex-wrap gap-2 mt-3">
                <span className="text-xs text-slate-400 dark:text-slate-500 self-center mr-1">IPv4:</span>
                {PRESETS_V4.map(p => (
                  <button key={p.value} onClick={() => setInput(p.value)}
                    className="text-xs px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-sky-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors font-mono">
                    {p.label}
                  </button>
                ))}
                <span className="text-xs text-slate-400 dark:text-slate-500 self-center ml-2 mr-1">IPv6:</span>
                {PRESETS_V6.map(p => (
                  <button key={p.value} onClick={() => setInput(p.value)}
                    className="text-xs px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-sky-400 hover:text-sky-600 dark:hover:text-sky-400 transition-colors font-mono">
                    {p.label}
                  </button>
                ))}
              </div>
            </section>

            {/* ── Error ─────────────────────────────────────── */}
            {result.version === 0 && input.trim() && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
                {result.error}
              </div>
            )}

            {/* ── IPv4 Results ─────────────────────────────── */}
            {result.version === 4 && <IPv4Panel result={result as IPv4Result} splitPrefix={splitPrefix} setSplitPrefix={setSplitPrefix} splitEntries={splitEntries} />}

            {/* ── IPv6 Results ─────────────────────────────── */}
            {result.version === 6 && <IPv6Panel result={result as IPv6Result} />}

            {/* ── Empty state ──────────────────────────────── */}
            {result.version === 0 && !input.trim() && (
              <div className="flex flex-col items-center gap-3 py-20 text-slate-400 dark:text-slate-500">
                <svg className="w-16 h-16 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
                <p className="text-sm">Enter an IP address above to get started</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── IPv4 Panel ─────────────────────────────────────────────────────────── */

function IPv4Panel({ result, splitPrefix, setSplitPrefix, splitEntries }: {
  result: IPv4Result
  splitPrefix: number
  setSplitPrefix: (n: number) => void
  splitEntries: SubnetEntry[] | null
}) {
  const [copied, setCopied] = useState<string | null>(null)

  const copy = (value: string, key: string) => {
    navigator.clipboard.writeText(value).catch(() => {})
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  const maxSplit = Math.min(30, result.prefix + 9)  // up to 512 subnets
  const splitCount = splitEntries?.length ?? 0

  return (
    <div className="space-y-6">

      {/* ── Result cards ──────────────────────────────────── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          Network Details — IPv4 / {result.prefix}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'IP Address',       value: result.inputIp,         sub: result.ipHex,             key: 'ip' },
            { label: 'Network Address',  value: result.networkAddress,   sub: result.networkHex,        key: 'net' },
            { label: 'Broadcast',        value: result.broadcastAddress, sub: `/${result.prefix}`,      key: 'bcast' },
            { label: 'Subnet Mask',      value: result.subnetMask,       sub: `/${result.prefix}`,      key: 'mask' },
            { label: 'Wildcard Mask',    value: result.wildcardMask,     sub: 'inverse mask',           key: 'wild' },
            { label: 'First Host',       value: result.firstHost,        sub: 'first usable',           key: 'first' },
            { label: 'Last Host',        value: result.lastHost,         sub: 'last usable',            key: 'last' },
            { label: 'Usable Hosts',     value: result.usableHosts.toLocaleString(), sub: `of ${result.totalAddresses.toLocaleString()} total`, key: 'hosts' },
          ].map(card => (
            <button
              key={card.key}
              onClick={() => copy(card.value, card.key)}
              title="Click to copy"
              className={`text-left p-3.5 rounded-xl border transition-all group ${
                copied === card.key
                  ? 'border-sky-400 bg-sky-50 dark:bg-sky-900/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-300 dark:hover:border-sky-700 hover:shadow-sm'
              }`}
            >
              <div className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">{card.label}</div>
              <div className={`font-mono text-sm font-semibold ${copied === card.key ? 'text-sky-600 dark:text-sky-400' : 'text-slate-800 dark:text-slate-100'}`}>
                {copied === card.key ? 'Copied!' : card.value}
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">{card.sub}</div>
            </button>
          ))}
        </div>
      </section>

      {/* ── Tags ──────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2">
        <Tag label="Class" value={result.ipClass} color="indigo" />
        <Tag label="Type" value={result.ipType} color={result.ipType.startsWith('Private') ? 'green' : result.ipType === 'Loopback' ? 'amber' : 'sky'} />
        <Tag label="CIDR" value={`${result.networkAddress}/${result.prefix}`} color="slate" mono />
        <Tag label="Range" value={`${result.firstHost} – ${result.lastHost}`} color="slate" mono />
      </div>

      {/* ── Binary Breakdown ───────────────────────────────── */}
      <section>
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          Binary Breakdown
        </h2>
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 space-y-4 overflow-x-auto">
          <BinaryRow label="IP Address"     bits={result.ipBinary}        prefix={result.prefix} />
          <BinaryRow label="Subnet Mask"    bits={result.maskBinary}      prefix={result.prefix} mask />
          <BinaryRow label="Network"        bits={result.networkBinary}   prefix={result.prefix} />
          <BinaryRow label="Broadcast"      bits={result.broadcastBinary} prefix={result.prefix} />

          {/* Legend + bit ruler */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
            <div className="flex items-center gap-5 mb-2">
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="inline-block w-3 h-3 rounded-sm bg-sky-500/20 border border-sky-500/40" />
                Network bits ({result.prefix})
              </span>
              <span className="flex items-center gap-1.5 text-xs text-slate-500">
                <span className="inline-block w-3 h-3 rounded-sm bg-emerald-500/20 border border-emerald-500/40" />
                Host bits ({32 - result.prefix})
              </span>
            </div>
            {/* Visual bit bar */}
            <div className="flex h-5 rounded overflow-hidden">
              <div className="bg-sky-500/30 dark:bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-[9px] text-sky-700 dark:text-sky-300 font-semibold" style={{ width: `${(result.prefix / 32) * 100}%` }}>
                {result.prefix > 4 ? `/${result.prefix}` : ''}
              </div>
              {result.prefix < 32 && (
                <div className="flex-1 bg-emerald-500/20 dark:bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-[9px] text-emerald-700 dark:text-emerald-400 font-semibold">
                  {32 - result.prefix > 4 ? `${32 - result.prefix} host` : ''}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Subnet Split ──────────────────────────────────── */}
      {result.prefix < 30 && (
        <section>
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
            Subnet Split
          </h2>
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className="text-sm text-slate-600 dark:text-slate-300">Divide into</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">/</span>
                <select
                  value={splitPrefix}
                  onChange={e => setSplitPrefix(Number(e.target.value))}
                  className="font-mono text-sm px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
                >
                  {Array.from({ length: maxSplit - result.prefix }, (_, i) => result.prefix + 1 + i).map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <span className="text-xs text-slate-400">subnets</span>
              </div>
              {splitEntries && (
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  → <strong className="text-slate-700 dark:text-slate-200">{splitCount}</strong> subnets,{' '}
                  <strong className="text-slate-700 dark:text-slate-200">{splitEntries[0]?.hosts.toLocaleString()}</strong> hosts each
                </span>
              )}
              {splitEntries === null && (
                <span className="text-sm text-amber-600 dark:text-amber-400">More than 512 subnets — narrow the split prefix</span>
              )}
            </div>

            {splitEntries && splitEntries.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-700">
                      {['#', 'Network (CIDR)', 'First Host', 'Last Host', 'Broadcast', 'Hosts'].map(h => (
                        <th key={h} className="text-left py-2 pr-4 text-[10px] text-slate-400 uppercase tracking-wider font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {splitEntries.map((s, i) => (
                      <tr key={s.cidr} className={`border-b border-slate-50 dark:border-slate-800 ${i % 2 === 0 ? '' : 'bg-slate-50/50 dark:bg-slate-900/30'}`}>
                        <td className="py-1.5 pr-4 text-slate-400">{i + 1}</td>
                        <td className="py-1.5 pr-4 text-sky-600 dark:text-sky-400 font-semibold">{s.cidr}</td>
                        <td className="py-1.5 pr-4 text-slate-700 dark:text-slate-300">{s.firstHost}</td>
                        <td className="py-1.5 pr-4 text-slate-700 dark:text-slate-300">{s.lastHost}</td>
                        <td className="py-1.5 pr-4 text-slate-500 dark:text-slate-500">{s.broadcast}</td>
                        <td className="py-1.5 text-emerald-600 dark:text-emerald-400">{s.hosts.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}

/* ─── IPv6 Panel ─────────────────────────────────────────────────────────── */

function IPv6Panel({ result }: { result: IPv6Result }) {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = (v: string, k: string) => {
    navigator.clipboard.writeText(v).catch(() => {})
    setCopied(k)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
          Network Details — IPv6 / {result.prefix}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { label: 'Input Address',    value: result.compressed,      key: 'comp' },
            { label: 'Full Expanded',    value: result.fullAddress,     key: 'full' },
            { label: 'Network Prefix',   value: result.networkAddress,  key: 'net'  },
            { label: 'Last Address',     value: result.lastAddress,     key: 'last' },
          ].map(card => (
            <button key={card.key} onClick={() => copy(card.value, card.key)} title="Click to copy"
              className={`text-left p-4 rounded-xl border transition-all ${
                copied === card.key
                  ? 'border-sky-400 bg-sky-50 dark:bg-sky-900/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-sky-300 hover:shadow-sm'
              }`}>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider mb-1">{card.label}</div>
              <div className={`font-mono text-sm font-semibold break-all ${copied === card.key ? 'text-sky-600 dark:text-sky-400' : 'text-slate-800 dark:text-slate-100'}`}>
                {copied === card.key ? 'Copied!' : card.value}
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-2">
        <Tag label="Version"         value="IPv6"                  color="sky" />
        <Tag label="Type"            value={result.addressType}    color="indigo" />
        <Tag label="Prefix length"   value={`/${result.prefix}`}   color="slate" mono />
        <Tag label="Total addresses" value={result.totalAddresses} color="emerald" mono />
      </div>
    </div>
  )
}

/* ─── Binary row ─────────────────────────────────────────────────────────── */

function BinaryRow({ label, bits, prefix, mask = false }: {
  label: string; bits: string; prefix: number; mask?: boolean
}) {
  return (
    <div className="flex items-center gap-4 min-w-0">
      <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider w-24 shrink-0 text-right">
        {label}
      </span>
      <div className="flex items-center font-mono text-xs gap-0.5">
        {[0, 1, 2, 3].map(octet => (
          <span key={octet} className="flex items-center">
            {Array.from({ length: 8 }, (_, i) => {
              const idx = octet * 8 + i
              const bit = bits[idx]
              const isNet = idx < prefix
              return (
                <span
                  key={i}
                  className={`${
                    mask
                      ? isNet
                        ? 'text-sky-600 dark:text-sky-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                      : isNet
                        ? 'text-sky-700 dark:text-sky-300'
                        : 'text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {bit}
                </span>
              )
            })}
            {octet < 3 && <span className="text-slate-300 dark:text-slate-600 mx-1">.</span>}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ─── Tag chip ───────────────────────────────────────────────────────────── */

type TagColor = 'indigo' | 'sky' | 'green' | 'amber' | 'slate' | 'emerald'

const TAG_COLORS: Record<TagColor, string> = {
  indigo:  'bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-700',
  sky:     'bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-700',
  green:   'bg-green-50 dark:bg-green-900/40 text-green-700 dark:text-green-300 border-green-200 dark:border-green-700',
  amber:   'bg-amber-50 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700',
  slate:   'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  emerald: 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700',
}

function Tag({ label, value, color, mono }: { label: string; value: string; color: TagColor; mono?: boolean }) {
  return (
    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs ${TAG_COLORS[color]}`}>
      <span className="text-current/60 font-medium">{label}:</span>
      <span className={`font-semibold ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  )
}
