import { useState, useEffect, useCallback } from 'react'
import JwtToolbar from '../components/JwtToolbar'
import {
  parseJwt, verifySignature, getTokenStatus, fmtDuration,
  CLAIM_META, TIME_CLAIMS,
  SAMPLE_TOKEN, SAMPLE_SECRET,
  type JwtDecoded, type JwtParseResult, type VerifyResult, type TokenStatus,
} from '../hooks/useJwt'

/* ─── Helpers ────────────────────────────────────────────────────────────── */

function needsPem(alg: string) { return alg.startsWith('RS') || alg.startsWith('PS') || alg.startsWith('ES') }

/* ─── Page ───────────────────────────────────────────────────────────────── */

interface Props { onHome: () => void }

export default function JwtPage({ onHome }: Props) {
  const [darkMode, setDarkMode]     = useState(false)
  const [token, setToken]           = useState(SAMPLE_TOKEN)
  const [secret, setSecret]         = useState(SAMPLE_SECRET)
  const [result, setResult]         = useState<JwtParseResult>(() => parseJwt(SAMPLE_TOKEN))
  const [verify, setVerify]         = useState<VerifyResult>({ status: 'idle', message: '' })
  const [verifying, setVerifying]   = useState(false)

  // Re-parse whenever token changes
  useEffect(() => {
    const parsed = parseJwt(token)
    setResult(parsed)
    setVerify({ status: 'idle', message: '' })
  }, [token])

  // Auto-verify HMAC when secret changes (debounced)
  useEffect(() => {
    if (!('parts' in result)) return
    const alg = String(result.header.alg ?? '')
    if (!alg.startsWith('HS')) return
    if (!secret.trim()) { setVerify({ status: 'idle', message: '' }); return }
    const id = setTimeout(() => runVerify(result, secret), 400)
    return () => clearTimeout(id)
  }, [secret, result])

  const runVerify = useCallback(async (decoded: JwtDecoded, key: string) => {
    setVerifying(true)
    const r = await verifySignature(decoded, key)
    setVerify(r)
    setVerifying(false)
  }, [])

  const handleVerify = () => {
    if ('parts' in result) runVerify(result, secret)
  }

  const decoded = 'parts' in result ? result : null
  const alg     = decoded ? String(decoded.header.alg ?? '') : ''
  const status  = decoded ? getTokenStatus(decoded.payload) : null

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <JwtToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={() => { setToken(''); setSecret('') }}
          onLoadSample={() => { setToken(SAMPLE_TOKEN); setSecret(SAMPLE_SECRET) }}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">

          {/* ── Left panel: input ──────────────────────────── */}
          <div className="w-full md:w-[440px] md:shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-y-auto">

            {/* Token input */}
            <div className="p-5 border-b border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                Encoded Token
              </label>
              <textarea
                value={token}
                onChange={e => setToken(e.target.value)}
                rows={8}
                spellCheck={false}
                placeholder="Paste your JWT here…"
                className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-4 py-3 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-rose-500/30 placeholder:text-slate-400 placeholder:font-sans"
              />
              {/* Color-coded breakdown */}
              {decoded && <ColoredToken parts={decoded.parts} />}
            </div>

            {/* Algorithm badge */}
            {decoded && (
              <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
                <AlgBadge alg={alg} />
                {!!decoded.header.typ && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono border border-slate-200 dark:border-slate-700">
                    typ: {String(decoded.header.typ)}
                  </span>
                )}
                {!!decoded.header.kid && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono border border-slate-200 dark:border-slate-700">
                    kid: {String(decoded.header.kid)}
                  </span>
                )}
              </div>
            )}

            {/* Signature verification */}
            <div className="p-5">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                {needsPem(alg) ? 'Public Key (PEM)' : 'HMAC Secret'}
              </label>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-2">
                {needsPem(alg)
                  ? 'Paste the public key in PEM format to verify the signature'
                  : 'Enter the secret used to sign this token (auto-verifies for HS*)'}
              </p>
              {needsPem(alg) ? (
                <textarea
                  value={secret}
                  onChange={e => setSecret(e.target.value)}
                  rows={6}
                  spellCheck={false}
                  placeholder="-----BEGIN PUBLIC KEY-----&#10;...&#10;-----END PUBLIC KEY-----"
                  className="w-full resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs px-4 py-3 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500/30 placeholder:text-slate-400 placeholder:font-sans"
                />
              ) : (
                <input
                  type="text"
                  value={secret}
                  onChange={e => setSecret(e.target.value)}
                  placeholder="your-secret-key"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs px-4 py-2.5 font-mono focus:outline-none focus:ring-2 focus:ring-rose-500/30 placeholder:text-slate-400 placeholder:font-sans"
                />
              )}

              {alg && !alg.startsWith('HS') && alg !== 'none' && (
                <button
                  onClick={handleVerify}
                  disabled={verifying || !decoded || !secret.trim()}
                  className="mt-3 w-full py-2 text-xs font-semibold rounded-xl bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-700 hover:bg-rose-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                  {verifying ? 'Verifying…' : 'Verify Signature'}
                </button>
              )}

              {/* Verification result */}
              {verify.status !== 'idle' && <VerifyBadge result={verify} verifying={verifying} />}
            </div>
          </div>

          {/* ── Right panel: decoded output ─────────────────── */}
          <div className="flex-1 overflow-y-auto">
            {!token.trim() ? (
              <EmptyState />
            ) : !decoded ? (
              <ErrorBanner message={'error' in result ? result.error : 'Unknown error'} />
            ) : (
              <div className="p-6 space-y-5 max-w-3xl mx-auto">

                {/* Status banner */}
                {status && <StatusBanner status={status} />}

                {/* Header */}
                <Section
                  title="Header"
                  color="rose"
                  badge={alg || 'unknown'}
                  defaultOpen
                >
                  <ClaimsTable claims={decoded.header} />
                  <JsonBlock json={decoded.headerJson} />
                </Section>

                {/* Payload */}
                <Section
                  title="Payload"
                  color="violet"
                  badge={`${Object.keys(decoded.payload).length} claims`}
                  defaultOpen
                >
                  <ClaimsTable claims={decoded.payload} />
                  <JsonBlock json={decoded.payloadJson} />
                </Section>

                {/* Signature */}
                <Section title="Signature" color="teal" defaultOpen>
                  <SignaturePanel parts={decoded.parts} alg={alg} verify={verify} />
                </Section>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Color-coded token display ──────────────────────────────────────────── */

function ColoredToken({ parts }: { parts: { header: string; payload: string; signature: string } }) {
  return (
    <div className="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 font-mono text-[11px] break-all leading-relaxed">
      <span className="text-rose-500 dark:text-rose-400">{parts.header}</span>
      <span className="text-slate-400">.</span>
      <span className="text-violet-500 dark:text-violet-400">{parts.payload}</span>
      <span className="text-slate-400">.</span>
      <span className="text-teal-500 dark:text-teal-400">{parts.signature}</span>
      <div className="flex gap-4 mt-2 pt-2 border-t border-slate-200 dark:border-slate-700 text-[9px]">
        <span className="text-rose-500">■ Header</span>
        <span className="text-violet-500">■ Payload</span>
        <span className="text-teal-500">■ Signature</span>
      </div>
    </div>
  )
}

/* ─── Algorithm badge ────────────────────────────────────────────────────── */

function AlgBadge({ alg }: { alg: string }) {
  const color = alg.startsWith('HS') ? 'amber' : alg.startsWith('RS') || alg.startsWith('PS') ? 'blue' : alg.startsWith('ES') ? 'emerald' : alg === 'none' ? 'red' : 'slate'
  const colors: Record<string, string> = {
    amber:   'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700',
    blue:    'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700',
    emerald: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700',
    red:     'bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-700',
    slate:   'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-mono font-semibold border ${colors[color]}`}>
      alg: {alg || 'none'}
    </span>
  )
}

/* ─── Status banner ──────────────────────────────────────────────────────── */

function StatusBanner({ status }: { status: TokenStatus }) {
  const configs = {
    valid:         { bg: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700', icon: '✓', iconColor: 'text-emerald-500', label: 'Valid token', sub: '' },
    expired:       { bg: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700',           icon: '✕', iconColor: 'text-red-500',     label: 'Token expired', sub: '' },
    'not-yet-valid':{ bg: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700',  icon: '⧖', iconColor: 'text-amber-500',   label: 'Not yet valid', sub: '' },
    'no-exp':      { bg: 'bg-sky-50 dark:bg-sky-900/20 border-sky-200 dark:border-sky-700',           icon: '∞', iconColor: 'text-sky-500',     label: 'No expiry set', sub: '' },
  }
  const cfg = configs[status.state]

  const detail =
    status.state === 'expired'       ? `Expired ${fmtDuration(status.expiredAgo!)} ago · ${status.exp?.toISOString()}` :
    status.state === 'valid'         ? `Expires in ${fmtDuration(status.exp!.getTime() - Date.now())} · ${status.exp?.toISOString()}` :
    status.state === 'not-yet-valid' ? `Valid in ${fmtDuration(status.validIn!)} · nbf: ${status.nbf?.toISOString()}` :
    'This token has no exp claim and will not expire'

  return (
    <div className={`flex items-start gap-4 px-5 py-4 rounded-2xl border ${cfg.bg}`}>
      <span className={`text-2xl font-bold shrink-0 ${cfg.iconColor}`}>{cfg.icon}</span>
      <div>
        <div className={`text-sm font-bold ${cfg.iconColor}`}>{cfg.label}</div>
        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">{detail}</div>
        {status.iat && (
          <div className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Issued at: {status.iat.toISOString()} ({fmtDuration(Date.now() - status.iat.getTime())} ago)
          </div>
        )}
      </div>
    </div>
  )
}

/* ─── Section card ───────────────────────────────────────────────────────── */

type SectionColor = 'rose' | 'violet' | 'teal'
const SECTION_COLORS: Record<SectionColor, { header: string; badge: string }> = {
  rose:   { header: 'text-rose-600 dark:text-rose-400',   badge: 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-700' },
  violet: { header: 'text-violet-600 dark:text-violet-400', badge: 'bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-700' },
  teal:   { header: 'text-teal-600 dark:text-teal-400',   badge: 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-700' },
}

function Section({ title, color, badge, defaultOpen = false, children }: {
  title: string; color: SectionColor; badge?: string; defaultOpen?: boolean; children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const c = SECTION_COLORS[color]
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
      >
        <svg className={`w-3.5 h-3.5 transition-transform text-slate-400 ${open ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <span className={`text-sm font-bold ${c.header}`}>{title}</span>
        {badge && (
          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-mono font-semibold ${c.badge}`}>{badge}</span>
        )}
      </button>
      {open && <div className="border-t border-slate-100 dark:border-slate-800 p-5 space-y-4">{children}</div>}
    </div>
  )
}

/* ─── Claims table ───────────────────────────────────────────────────────── */

function ClaimsTable({ claims }: { claims: Record<string, unknown> }) {
  const now = Date.now()
  return (
    <div className="space-y-2">
      {Object.entries(claims).map(([key, value]) => {
        const meta  = CLAIM_META[key]
        const isTs  = TIME_CLAIMS.has(key) && typeof value === 'number'
        const ts    = isTs ? new Date((value as number) * 1000) : null
        const diff  = ts ? ts.getTime() - now : 0
        const isExp = key === 'exp'

        return (
          <div key={key} className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2 border-b border-slate-50 dark:border-slate-800 last:border-0">
            <div className="sm:w-40 shrink-0">
              <div className="text-xs font-semibold font-mono text-slate-700 dark:text-slate-200">{key}</div>
              {meta && <div className="text-[10px] text-slate-400 dark:text-slate-500 leading-tight mt-0.5">{meta.label}</div>}
            </div>
            <div className="flex-1 min-w-0">
              {isTs && ts ? (
                <div>
                  <div className="text-xs font-mono text-slate-700 dark:text-slate-200">{ts.toISOString()}</div>
                  <div className={`text-[10px] mt-0.5 font-medium ${
                    isExp && diff < 0 ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'
                  }`}>
                    {diff > 0 ? `in ${fmtDuration(diff)}` : `${fmtDuration(-diff)} ago`}
                    {isExp && diff < 0 ? ' — EXPIRED' : ''}
                  </div>
                </div>
              ) : Array.isArray(value) ? (
                <div className="flex flex-wrap gap-1">
                  {value.map((v, i) => (
                    <span key={i} className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      {String(v)}
                    </span>
                  ))}
                </div>
              ) : typeof value === 'boolean' ? (
                <span className={`text-xs font-semibold font-mono ${value ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                  {String(value)}
                </span>
              ) : typeof value === 'object' && value !== null ? (
                <pre className="text-[10px] font-mono text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded-lg p-2 overflow-x-auto">
                  {JSON.stringify(value, null, 2)}
                </pre>
              ) : (
                <span className="text-xs font-mono text-slate-700 dark:text-slate-200 break-all">{String(value)}</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ─── Raw JSON block (collapsible) ───────────────────────────────────────── */

function JsonBlock({ json }: { json: string }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <button
        onClick={() => setShow(s => !s)}
        className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">
        <svg className={`w-3 h-3 transition-transform ${show ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        Raw JSON
      </button>
      {show && (
        <pre className="mt-2 text-[11px] font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 overflow-x-auto text-slate-600 dark:text-slate-300 leading-relaxed">
          {json}
        </pre>
      )}
    </div>
  )
}

/* ─── Signature panel ────────────────────────────────────────────────────── */

function SignaturePanel({ parts, alg, verify }: {
  parts: { signature: string }; alg: string; verify: VerifyResult
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <InfoChip label="Algorithm" value={alg || 'unknown'} />
        <InfoChip label="Type" value={alg.startsWith('HS') ? 'Symmetric (HMAC)' : alg.startsWith('RS') || alg.startsWith('PS') ? 'Asymmetric (RSA)' : alg.startsWith('ES') ? 'Asymmetric (ECDSA)' : alg === 'none' ? 'None' : 'Unknown'} />
      </div>
      {verify.status !== 'idle' && <VerifyBadge result={verify} verifying={false} />}
      <div>
        <div className="text-[10px] text-slate-400 dark:text-slate-500 mb-1 uppercase tracking-wider">Signature (base64url)</div>
        <div className="text-[10px] font-mono text-teal-600 dark:text-teal-400 break-all bg-teal-50 dark:bg-teal-900/20 rounded-lg px-3 py-2 border border-teal-100 dark:border-teal-900">
          {parts.signature || '(empty)'}
        </div>
      </div>
    </div>
  )
}

/* ─── Verify result badge ────────────────────────────────────────────────── */

function VerifyBadge({ result, verifying }: { result: VerifyResult; verifying: boolean }) {
  if (verifying) return (
    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 mt-3">
      <span className="animate-spin">⟳</span> Verifying…
    </div>
  )

  const styles: Record<string, string> = {
    valid:       'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300',
    invalid:     'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-300',
    unsupported: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-300',
    error:       'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-700 text-red-700 dark:text-red-300',
    idle:        'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500',
  }

  return (
    <div className={`text-xs px-4 py-2.5 rounded-xl border font-medium mt-3 ${styles[result.status] ?? styles.idle}`}>
      {result.message}
    </div>
  )
}

/* ─── Misc ───────────────────────────────────────────────────────────────── */

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
      <span className="text-slate-400 dark:text-slate-500">{label}:</span>
      <span className="font-semibold text-slate-700 dark:text-slate-200 font-mono">{value}</span>
    </div>
  )
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 m-6 px-5 py-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300">
      <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
      </svg>
      <div>
        <div className="text-sm font-semibold">Invalid JWT</div>
        <div className="text-xs mt-1 font-mono">{message}</div>
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400 dark:text-slate-500">
      <svg className="w-16 h-16 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
      </svg>
      <p className="text-sm">Paste a JWT token on the left</p>
    </div>
  )
}
