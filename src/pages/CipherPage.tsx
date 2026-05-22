import { useState } from 'react'
import { useCipher, generateAesKey, generate3desKey, type Algorithm, type AesKeySize, type RsaKeySize } from '../hooks/useCipher'
import CipherToolbar from '../components/CipherToolbar'

interface Props { onHome: () => void }

const ALGORITHMS: Array<{ value: Algorithm; label: string; tag?: string }> = [
  { value: 'aes-gcm',   label: 'AES-GCM'   },
  { value: 'aes-cbc',   label: 'AES-CBC'   },
  { value: 'rsa-oaep',  label: 'RSA-OAEP'  },
  { value: '3des-cbc',  label: '3DES-CBC',  tag: 'Legacy' },
]

const AES_SIZES: AesKeySize[] = [128, 192, 256]
const RSA_SIZES: RsaKeySize[] = [2048, 4096]

export default function CipherPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const [copiedOutput, setCopiedOutput] = useState(false)
  const [copiedPub, setCopiedPub]       = useState(false)
  const [copiedPriv, setCopiedPriv]     = useState(false)

  const {
    algorithm, setAlgorithm, operation, setOperation,
    input, setInput, output, error, loading,
    aesKey, setAesKey, aesKeySize, setAesKeySize,
    rsaPublicKey, setRsaPublicKey, rsaPrivateKey, setRsaPrivateKey,
    rsaKeySize, setRsaKeySize, rsaGenerating, generatedKeys,
    tdesKey, setTdesKey,
    run, genRsaKeyPair, clear, swap,
  } = useCipher()

  const copy = (text: string, cb: (v: boolean) => void) => {
    navigator.clipboard.writeText(text); cb(true); setTimeout(() => cb(false), 1500)
  }

  const isAes  = algorithm === 'aes-gcm' || algorithm === 'aes-cbc'
  const isRsa  = algorithm === 'rsa-oaep'
  const is3des = algorithm === '3des-cbc'

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col min-h-screen md:h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <CipherToolbar
          darkMode={darkMode}
          onHome={onHome}
          onClear={clear}
          onSwap={swap}
          onToggleDark={() => setDarkMode(d => !d)}
        />

        <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">
          {/* ── Left panel: inputs & keys ── */}
          <div className="w-full md:w-[440px] md:shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700 flex flex-col bg-white dark:bg-slate-900 overflow-y-auto">
            <div className="p-4 flex flex-col gap-4">

              {/* Algorithm selector */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Algorithm</label>
                <div className="flex gap-1 flex-wrap">
                  {ALGORITHMS.map(a => (
                    <button key={a.value} onClick={() => setAlgorithm(a.value)}
                      className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                        algorithm === a.value
                          ? 'bg-cyan-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}>
                      {a.label}
                      {a.tag && <span className="ml-1 text-[9px] opacity-70">{a.tag}</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Operation toggle */}
              <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                {(['encrypt', 'decrypt'] as const).map(op => (
                  <button key={op} onClick={() => setOperation(op)}
                    className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold transition-colors ${
                      operation === op
                        ? op === 'encrypt'
                          ? 'bg-cyan-500 text-white'
                          : 'bg-slate-700 dark:bg-slate-600 text-white'
                        : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}>
                    {op === 'encrypt' ? <LockIcon /> : <UnlockIcon />}
                    {op === 'encrypt' ? 'Encrypt' : 'Decrypt'}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                  {operation === 'encrypt' ? 'Plaintext' : 'Ciphertext (Base64)'}
                </label>
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder={operation === 'encrypt' ? 'Enter text to encrypt…' : 'Paste Base64 ciphertext…'}
                  spellCheck={false}
                  rows={5}
                  className="w-full resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2.5 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/30 placeholder:text-slate-400 placeholder:font-sans"
                />
              </div>

              {/* ─── AES key section ─── */}
              {isAes && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Key (hex)</label>
                    <div className="flex items-center gap-1">
                      {AES_SIZES.map(s => (
                        <button key={s} onClick={() => setAesKeySize(s)}
                          className={`px-2 py-0.5 text-[10px] font-bold rounded transition-colors ${
                            aesKeySize === s ? 'bg-cyan-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                          }`}>
                          {s}
                        </button>
                      ))}
                      <button onClick={() => setAesKey(generateAesKey(aesKeySize))}
                        className="ml-1 px-2 py-0.5 text-[10px] font-semibold rounded bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-200 dark:hover:bg-cyan-900/50 transition-colors">
                        Generate
                      </button>
                    </div>
                  </div>
                  <input
                    value={aesKey}
                    onChange={e => setAesKey(e.target.value)}
                    placeholder={`${aesKeySize / 4} hex characters`}
                    spellCheck={false}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/30 placeholder:text-slate-400"
                  />
                  {aesKey && (
                    <p className="mt-1 text-[10px] text-slate-400 font-mono">
                      {aesKey.replace(/\s/g, '').length / 2} bytes
                      {algorithm === 'aes-gcm' && ' · IV embedded in output (12 B nonce + 16 B auth tag)'}
                      {algorithm === 'aes-cbc' && ' · IV embedded in output (16 B prefix)'}
                    </p>
                  )}
                </div>
              )}

              {/* ─── RSA key section ─── */}
              {isRsa && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <button onClick={genRsaKeyPair} disabled={rsaGenerating}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-500 text-white hover:bg-cyan-600 disabled:opacity-60 transition-colors">
                      {rsaGenerating ? <SpinIcon className="animate-spin" /> : <KeyIcon />}
                      {rsaGenerating ? 'Generating…' : 'Generate Key Pair'}
                    </button>
                    <div className="flex gap-1">
                      {RSA_SIZES.map(s => (
                        <button key={s} onClick={() => setRsaKeySize(s)}
                          className={`px-2 py-1 text-[10px] font-bold rounded transition-colors ${
                            rsaKeySize === s ? 'bg-cyan-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                          }`}>
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  {operation === 'encrypt' && (
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Public Key (PEM)</label>
                      <textarea
                        value={rsaPublicKey}
                        onChange={e => setRsaPublicKey(e.target.value)}
                        placeholder="-----BEGIN PUBLIC KEY-----&#10;…&#10;-----END PUBLIC KEY-----"
                        spellCheck={false}
                        rows={5}
                        className="w-full resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-[10px] px-3 py-2 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/30 placeholder:text-slate-400"
                      />
                      <p className="mt-1 text-[10px] text-amber-600 dark:text-amber-400">
                        RSA-OAEP/SHA-256 · max plaintext: ~{rsaKeySize === 2048 ? '214' : '470'} bytes
                      </p>
                    </div>
                  )}

                  {operation === 'decrypt' && (
                    <div>
                      <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">Private Key (PEM)</label>
                      <textarea
                        value={rsaPrivateKey}
                        onChange={e => setRsaPrivateKey(e.target.value)}
                        placeholder="-----BEGIN PRIVATE KEY-----&#10;…&#10;-----END PRIVATE KEY-----"
                        spellCheck={false}
                        rows={5}
                        className="w-full resize-none rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-[10px] px-3 py-2 font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-cyan-500/30 placeholder:text-slate-400"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* ─── 3DES key section ─── */}
              {is3des && (
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700">
                      <WarningIcon />
                      <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">Legacy — prefer AES-GCM for new systems</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Key (hex, 48 chars = 24 bytes)</label>
                    <button onClick={() => setTdesKey(generate3desKey())}
                      className="px-2 py-0.5 text-[10px] font-semibold rounded bg-cyan-100 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-200 transition-colors">
                      Generate
                    </button>
                  </div>
                  <input
                    value={tdesKey}
                    onChange={e => setTdesKey(e.target.value)}
                    placeholder="48 hex characters (24 bytes)"
                    spellCheck={false}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/30 placeholder:text-slate-400"
                  />
                  {tdesKey && (
                    <p className="mt-1 text-[10px] text-slate-400 font-mono">
                      {tdesKey.replace(/\s/g, '').length / 2} bytes · IV embedded (8 B prefix) · PKCS#7 padding
                    </p>
                  )}
                </div>
              )}

              {/* Run button */}
              <button
                onClick={run}
                disabled={loading || !input}
                className={`w-full py-2.5 text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 ${
                  operation === 'encrypt'
                    ? 'bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-500/20'
                    : 'bg-slate-700 dark:bg-slate-600 hover:bg-slate-800 text-white'
                }`}>
                {loading ? <SpinIcon className="animate-spin" /> : operation === 'encrypt' ? <LockIcon /> : <UnlockIcon />}
                {loading ? 'Processing…' : operation === 'encrypt' ? 'Encrypt' : 'Decrypt'}
              </button>
            </div>
          </div>

          {/* ── Right panel: output ── */}
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            {/* Error banner */}
            {error && (
              <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 px-4 py-3 flex items-start gap-2">
                <WarningIcon className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 dark:text-red-400 font-medium">{error}</p>
              </div>
            )}

            {/* Output */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  {operation === 'encrypt' ? 'Ciphertext (Base64)' : 'Plaintext'}
                </label>
                {output && (
                  <button onClick={() => copy(output, setCopiedOutput)}
                    className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                    {copiedOutput ? <CheckIcon /> : <CopyIcon />} {copiedOutput ? 'Copied!' : 'Copy'}
                  </button>
                )}
              </div>
              <textarea
                readOnly
                value={output}
                placeholder={`${operation === 'encrypt' ? 'Encrypted' : 'Decrypted'} result appears here…`}
                spellCheck={false}
                className="w-full h-44 resize-none rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs px-4 py-3 font-mono leading-relaxed focus:outline-none placeholder:text-slate-300 dark:placeholder:text-slate-600"
              />
            </div>

            {/* RSA generated key pair display */}
            {isRsa && generatedKeys && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircleIcon />
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {rsaKeySize}-bit RSA key pair generated
                  </span>
                </div>

                <PemCard
                  label="Public Key"
                  pem={generatedKeys.publicPem}
                  copied={copiedPub}
                  onCopy={() => copy(generatedKeys.publicPem, setCopiedPub)}
                  accent="emerald"
                />
                <PemCard
                  label="Private Key"
                  pem={generatedKeys.privatePem}
                  copied={copiedPriv}
                  onCopy={() => copy(generatedKeys.privatePem, setCopiedPriv)}
                  accent="amber"
                  warning="Keep this private — never share it"
                />
              </div>
            )}

            {/* Algorithm info cards */}
            {!output && !error && (
              <AlgoInfo algorithm={algorithm} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── PEM display card ───────────────────────────────────────────────────── */

function PemCard({ label, pem, copied, onCopy, accent, warning }: {
  label: string; pem: string; copied: boolean; onCopy: () => void; accent: 'emerald' | 'amber'; warning?: string
}) {
  const [expanded, setExpanded] = useState(false)
  const colors = accent === 'emerald'
    ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10'
    : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10'

  return (
    <div className={`rounded-xl border ${colors} overflow-hidden`}>
      <div className="flex items-center gap-2 px-4 py-2">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{label}</span>
        {warning && <span className="text-[10px] text-amber-600 dark:text-amber-400">{warning}</span>}
        <div className="flex-1" />
        <button onClick={() => setExpanded(e => !e)}
          className="text-[10px] text-slate-400 hover:text-slate-600 font-medium transition-colors">
          {expanded ? 'Collapse' : 'Expand'}
        </button>
        <button onClick={onCopy}
          className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
          {copied ? <CheckIcon /> : <CopyIcon />} {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      {expanded && (
        <pre className="px-4 pb-3 text-[10px] font-mono text-slate-700 dark:text-slate-300 whitespace-pre-wrap break-all">
          {pem}
        </pre>
      )}
    </div>
  )
}

/* ── Algorithm info ─────────────────────────────────────────────────────── */

const ALGO_INFO: Record<string, { title: string; desc: string; use: string; color: string }> = {
  'aes-gcm':  { title: 'AES-GCM', desc: 'Authenticated encryption with AEAD — authenticates both ciphertext and associated data, detects tampering.', use: 'Modern APIs, TLS 1.3, file encryption, storage encryption', color: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/10' },
  'aes-cbc':  { title: 'AES-CBC', desc: 'Cipher Block Chaining mode — requires separate MAC for authentication. Widely supported in legacy systems.', use: 'Legacy systems, payment protocols (PCI-DSS), database field encryption', color: 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-900/10' },
  'rsa-oaep': { title: 'RSA-OAEP', desc: 'Asymmetric encryption with OAEP padding. Encrypt with public key, decrypt with private key. Best for key exchange.', use: 'Key wrapping, token encryption, certificate operations', color: 'border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-900/10' },
  '3des-cbc': { title: '3DES-CBC', desc: 'Triple DES: applies DES three times per block (EDE mode). Deprecated — 112-bit effective security.', use: 'Legacy payment terminals (ISO 9564), older banking protocols only', color: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10' },
}

function AlgoInfo({ algorithm }: { algorithm: Algorithm }) {
  const info = ALGO_INFO[algorithm]
  return (
    <div className={`rounded-xl border p-4 ${info.color}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{info.title}</span>
        {algorithm === '3des-cbc' && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-200 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 font-semibold">Deprecated</span>
        )}
        {algorithm === 'aes-gcm' && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-200 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-semibold">Recommended</span>
        )}
      </div>
      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-2">{info.desc}</p>
      <p className="text-[10px] text-slate-500 dark:text-slate-400"><strong>Use cases:</strong> {info.use}</p>
    </div>
  )
}

/* ── Icons ──────────────────────────────────────────────────────────────── */

const si = (d: string, size = 14) => (
  <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
)
const LockIcon       = () => si('M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z')
const UnlockIcon     = () => si('M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z')
const KeyIcon        = () => si('M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z')
const CopyIcon       = () => si('M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75')
const CheckIcon      = () => si('M4.5 12.75l6 6 9-13.5')
const CheckCircleIcon = () => si('M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z', 16)

function WarningIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width={14} height={14} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  )
}

function SpinIcon({ className }: { className?: string }) {
  return (
    <svg className={className} width={14} height={14} fill="none" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeOpacity="0.25" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
