import { useState, useRef, useEffect, useMemo } from 'react'
import UserMenu from '../components/UserMenu'
import AuthModal from '../components/AuthModal'

/* ── useInView ───────────────────────────────────────────── */

function useInView(threshold = 0.08): [React.RefObject<HTMLDivElement>, boolean] {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return [ref, visible]
}

/* ── Types ───────────────────────────────────────────────── */

interface Tool {
  num: number
  title: string
  desc: string
  icon: string          // SVG path
  shipped: boolean
  page?: string         // route key when shipped
}

interface Category {
  num: number
  title: string
  icon: string          // SVG path
  accent: string        // CSS color for headers
  tools: Tool[]
}

/* ── Tool data ───────────────────────────────────────────── */

const P = {
  code:     'M14.25 9.75L16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0020.25 18V6A2.25 2.25 0 0018 3.75H6A2.25 2.25 0 003.75 6v12A2.25 2.25 0 006 20.25z',
  lock:     'M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z',
  shield:   'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
  key:      'M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z',
  hash:     'M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5l-3.9 19.5m-2.1-19.5l-3.9 19.5',
  link:     'M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244',
  globe:    'M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418',
  clock:    'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
  calendar: 'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5',
  doc:      'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  db:       'M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75',
  search:   'M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z',
  sparkle:  'M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z',
  table:    'M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-3.75 0V5.625m0 12.75v-1.5c0-.621.504-1.125 1.125-1.125m18.375 2.625V5.625m0 12.75c0 .621-.504 1.125-1.125 1.125m1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125m0 3.75h-1.5A1.125 1.125 0 0118 18.375M20.625 4.5H3.375m17.25 0c.621 0 1.125.504 1.125 1.125M20.625 4.5h-1.5C18.504 4.5 18 5.004 18 5.625m3.75 0v1.5c0 .621-.504 1.125-1.125 1.125M3.375 4.5c-.621 0-1.125.504-1.125 1.125M3.375 4.5h1.5C5.496 4.5 6 5.004 6 5.625m-3.75 0v1.5c0 .621.504 1.125 1.125 1.125',
  arrows:   'M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5',
  bars:     'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12',
  swatch:   'M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88',
  info:     'M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z',
  qr:       'M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 013.75 9.375v-4.5zM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 01-1.125-1.125v-4.5zM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0113.5 9.375v-4.5z',
}

const CATEGORIES: Category[] = [
  {
    num: 1, title: 'Data Formatting & Validation', accent: '#818cf8', icon: P.code,
    tools: [
      { num: 1,  title: 'JSON Formatter',       desc: 'Beautify, minify & validate JSON',           icon: P.code,    shipped: true,  page: 'json'   },
      { num: 2,  title: 'XML Formatter',         desc: 'Format & validate XML with tree view',       icon: P.code,    shipped: true,  page: 'xml'    },
      { num: 3,  title: 'YAML ↔ JSON',          desc: 'Bidirectional conversion for configs',       icon: P.arrows,  shipped: true,  page: 'yaml'   },
      { num: 4,  title: 'CSV → JSON / XML',      desc: 'Tabular data to API-friendly formats',      icon: P.table,   shipped: true,  page: 'csv'    },
      { num: 5,  title: 'SQL Formatter',         desc: 'Clean up long unreadable SQL queries',      icon: P.db,      shipped: true,  page: 'sql'    },
    ],
  },
  {
    num: 2, title: 'Encoders & Decoders', accent: '#fbbf24', icon: P.lock,
    tools: [
      { num: 6,  title: 'URL Encoder/Decoder',  desc: '%-encode special URL characters',           icon: P.link,    shipped: true,  page: 'urlencoder'    },
      { num: 7,  title: 'Base64 Encoder',        desc: 'Binary data in text environments',          icon: P.lock,    shipped: true,  page: 'base64'        },
      { num: 8,  title: 'JWT Debugger',          desc: 'Decode header, payload & signature',        icon: P.shield,  shipped: true,  page: 'jwt'    },
      { num: 9,  title: 'HTML Entity Encoder',   desc: '< ↔ &lt; for XSS prevention',              icon: P.code,    shipped: true,  page: 'htmlentity'    },
      { num: 10, title: 'Hex/Binary/Decimal',    desc: 'Cross-base number & string conversion',     icon: P.hash,    shipped: true,  page: 'baseconverter' },
    ],
  },
  {
    num: 3, title: 'Cryptography & Hashing', accent: '#f87171', icon: P.key,
    tools: [
      { num: 11, title: 'Hash Generators',       desc: 'MD5, SHA-1, SHA-256, SHA-512 checksums',   icon: P.hash,    shipped: true,  page: 'hash'   },
      { num: 12, title: 'HMAC Generator',        desc: 'Keyed MAC for testing API webhooks',        icon: P.key,     shipped: true,  page: 'hmac'   },
      { num: 13, title: 'Cipher Tools',          desc: 'AES, RSA, DES encrypt/decrypt',            icon: P.lock,    shipped: true,  page: 'cipher' },
      { num: 14, title: 'Password Generator',    desc: 'Configurable random secrets & API keys',   icon: P.sparkle, shipped: true,  page: 'password' },
      { num: 15, title: 'UUID / GUID',           desc: 'Bulk v4 / v1 UUIDs for DB seeding',        icon: P.info,    shipped: true,  page: 'uuid'   },
    ],
  },
  {
    num: 4, title: 'Text & Code Utilities', accent: '#4ade80', icon: P.doc,
    tools: [
      { num: 16, title: 'Text Diff Checker',     desc: 'Side-by-side visual diff of text & code',  icon: P.arrows,  shipped: true,  page: 'diff'          },
      { num: 17, title: 'Regex Tester',          desc: 'Real-time match highlighting',             icon: P.search,  shipped: true,  page: 'regex'         },
      { num: 18, title: 'Case Converter',        desc: 'camelCase, snake_case, kebab, PASCAL…',    icon: P.bars,    shipped: true,  page: 'caseconverter' },
      { num: 19, title: 'Markdown Previewer',    desc: 'Split-screen editor with live render',     icon: P.doc,     shipped: true,  page: 'editor' },
      { num: 20, title: 'Text Inspector',        desc: 'Count, clean & sort lines of text',        icon: P.bars,    shipped: true,  page: 'textinspector' },
    ],
  },
  {
    num: 5, title: 'Web & Network Utilities', accent: '#60a5fa', icon: P.globe,
    tools: [
      { num: 21, title: 'User-Agent Parser',     desc: 'OS, browser & device from UA string',      icon: P.info,    shipped: true,  page: 'uaparser'      },
      { num: 22, title: 'Query String Parser',   desc: 'URL string → readable key-value table',    icon: P.link,    shipped: true,  page: 'querystring'   },
      { num: 23, title: 'IP & Subnet Calc',      desc: 'CIDR, broadcast, host range',              icon: P.globe,   shipped: true,  page: 'subnet' },
      { num: 24, title: 'HTTP Status Codes',     desc: 'Searchable directory of all HTTP codes',   icon: P.info,    shipped: true,  page: 'httpstatus'    },
      { num: 25, title: 'Color Converter',       desc: 'HEX ↔ RGB ↔ HSL ↔ CMYK',                 icon: P.swatch,  shipped: true,  page: 'colorconverter'},
    ],
  },
  {
    num: 6, title: 'Time & Data Generators', accent: '#c084fc', icon: P.clock,
    tools: [
      { num: 26, title: 'Unix Timestamp',        desc: 'Human dates ↔ Epoch seconds/ms',           icon: P.clock,   shipped: true,  page: 'timestamp' },
      { num: 27, title: 'Cron Parser',           desc: '*/15 * * * * → "Every 15 minutes"',        icon: P.calendar,shipped: true,  page: 'cron'   },
      { num: 28, title: 'Lorem Ipsum',           desc: 'Placeholder text & structured mock data',  icon: P.doc,     shipped: true,  page: 'lorem'  },
      { num: 29, title: 'QR Code Generator',     desc: 'URLs & text → downloadable QR image',      icon: P.qr,      shipped: true,  page: 'qr'     },
      { num: 30, title: 'URL Parser',            desc: 'Protocol, path, query, hash breakdown',    icon: P.link,    shipped: true,  page: 'urlparser' },
      { num: 31, title: 'Timer & Stopwatch',     desc: 'Stopwatch with laps & countdown timer',    icon: P.clock,   shipped: true,  page: 'timer'     },
    ],
  },
]

/* ── Props ───────────────────────────────────────────────── */

interface Props {
  onLaunchEditor: () => void
  onLaunchJson: () => void
  onNavigate?: (page: string) => void
}

/* ── Main component ──────────────────────────────────────── */

export default function HomePage({ onLaunchEditor, onLaunchJson, onNavigate }: Props) {
  const [authTab, setAuthTab] = useState<'login' | 'register' | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const navigate = (page: string) => {
    if (page === 'editor') onLaunchEditor()
    else if (page === 'json') onLaunchJson()
    else onNavigate?.(page)
  }

  const shippedTotal = CATEGORIES.flatMap(c => c.tools).filter(t => t.shipped).length

  return (
    <div className="min-h-screen relative" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
      {/* Background glows — give glass cards something to refract */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div style={{ position: 'absolute', width: 700, height: 700, borderRadius: '50%', top: -200, left: -150, background: 'radial-gradient(circle, rgba(99,102,241,0.13) 0%, transparent 70%)', filter: 'blur(20px)' }} />
        <div style={{ position: 'absolute', width: 600, height: 600, borderRadius: '50%', top: 100, right: -100, background: 'radial-gradient(circle, rgba(59,130,246,0.1) 0%, transparent 70%)', filter: 'blur(20px)' }} />
        <div style={{ position: 'absolute', width: 500, height: 500, borderRadius: '50%', bottom: 0, left: '30%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', filter: 'blur(20px)' }} />
      </div>
      {/* Sticky navbar */}
      <nav className="sticky top-0 z-20 border-b border-white/10"
        style={{ background: 'rgba(26,37,53,0.88)', backdropFilter: 'blur(12px)' }}>
        <div className="flex items-center px-4 sm:px-6 lg:px-10 py-4">
          <div className="flex items-center gap-3 mr-4 sm:mr-8 lg:mr-14">
            <img src="/logo.png" alt="DEV Magic Box" className="w-9 h-9 rounded-lg object-cover" />
            <div className="leading-tight">
              <div className="text-[10px] tracking-[0.2em] text-white/60 font-medium">DEV</div>
              <div className="text-sm tracking-[0.15em] text-white font-bold">Magic Box</div>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-5 lg:gap-8 text-sm">
            <a href="#hero" className="text-white font-semibold cursor-pointer">Home</a>
            <a href="#tools" className="text-white/50 hover:text-white/80 cursor-pointer transition-colors">Tools</a>
            <span className="text-white/50 hover:text-white/80 cursor-pointer transition-colors">API</span>
            <span className="text-white/50 hover:text-white/80 cursor-pointer transition-colors">Settings</span>
          </div>
          <div className="flex-1" />
          <span className="hidden md:flex items-center gap-1.5 mr-4 lg:mr-6 text-xs text-white/40">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            {shippedTotal} tools live
          </span>
          <UserMenu dark onOpenAuth={(tab) => setAuthTab(tab ?? 'login')} />
          {/* Mobile hamburger */}
          <button
            className="sm:hidden ml-3 p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            onClick={() => setMenuOpen(o => !o)}
            aria-label="Toggle menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              {menuOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>
        {/* Mobile nav dropdown */}
        {menuOpen && (
          <div className="sm:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-3 text-sm">
            <a href="#hero" className="text-white font-semibold" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#tools" className="text-white/60" onClick={() => setMenuOpen(false)}>Tools</a>
            <span className="text-white/60">API</span>
            <span className="text-white/60">Settings</span>
            <span className="flex items-center gap-1.5 text-xs text-white/40 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {shippedTotal} tools live
            </span>
          </div>
        )}
      </nav>

      {authTab && <AuthModal defaultTab={authTab} onClose={() => setAuthTab(null)} />}

      {/* ── Hero ──────────────────────────────────────────── */}
      <section id="hero" className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-10 px-4 sm:px-8 lg:px-12 py-10 lg:py-16 min-h-[calc(100vh-64px)]">
        {/* Typing terminal */}
        <TerminalWindow />

        {/* Hero cards — one per category */}
        <div className="flex flex-col gap-4 w-full max-w-full lg:max-w-[480px]">
          <div className="mb-2">
            <p className="text-xs font-semibold tracking-widest text-indigo-400/80 uppercase mb-3">DEV Magic Box</p>
            <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              The developer tools you trust,<br />
              <span style={{ color: '#818cf8' }}>without the ad tracker</span> trust issues.
            </h1>
            <p className="text-white/55 text-sm mt-3 leading-relaxed">
              Stop pasting sensitive data into sketchy websites. 30+ essential developer utilities—JSON formatters, JWT decoders, regex testers, crypto hashers—in a single blazing-fast workspace. No context-switching, no ad clutter, <span className="text-white/80 font-medium">absolutely no data tracking.</span>
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3">
            {CATEGORIES.map((cat, i) => {
              const live = cat.tools.filter(t => t.shipped).length
              return (
                <HeroCard
                  key={cat.num}
                  index={i}
                  icon={cat.icon}
                  accent={cat.accent}
                  title={cat.title}
                  live={live}
                  total={cat.tools.length}
                  onClick={() => document.getElementById(`category-${cat.num}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                />
              )
            })}
          </div>
          <a href="#tools"
            className="flex items-center justify-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors mt-2 cursor-pointer">
            See all 31 tools
            <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </a>
        </div>
      </section>

      {/* ── Full catalog ──────────────────────────────────── */}
      <section id="tools" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Divider */}
        <div className="flex items-center gap-4 mb-12">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-xs font-semibold tracking-[0.2em] text-white/35 uppercase">All Tools</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {CATEGORIES.map(cat => (
          <CategorySection key={cat.num} category={cat} onNavigate={navigate} />
        ))}
      </section>

      {/* Footer */}
      <footer className="text-center py-8 border-t border-white/8 text-white/25 text-xs">
        DEV Magic Box &nbsp;·&nbsp; {shippedTotal} of 31 tools live &nbsp;·&nbsp; 2026
      </footer>
    </div>
  )
}

/* ── Hero card (per category) ────────────────────────────── */

function HeroCard({ icon, accent, title, live, total, onClick, index }: {
  icon: string; accent: string; title: string
  live: number; total: number; onClick?: () => void; index: number
}) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl p-4 transition-all duration-200 ${onClick ? 'cursor-pointer hover:scale-[1.03]' : 'cursor-default'}`}
      style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        backdropFilter: 'blur(16px) saturate(1.6)',
        WebkitBackdropFilter: 'blur(16px) saturate(1.6)',
        animation: `fadeSlideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${index * 80 + 150}ms both`,
      }}
    >
      <SI path={icon} size={22} style={{ color: accent }} />
      <div className="text-white font-semibold text-sm mt-2 leading-tight">{title}</div>
      <div className="flex items-center gap-1.5 mt-2">
        {live > 0
          ? <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded" style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80' }}>{live} Live</span>
          : <span className="text-[11px] text-white/30">Coming soon</span>
        }
        <span className="text-[11px] text-white/30">/ {total}</span>
      </div>
    </div>
  )
}

/* ── Category section ────────────────────────────────────── */

function CategorySection({ category, onNavigate }: { category: Category; onNavigate: (page: string) => void }) {
  const live = category.tools.filter(t => t.shipped).length
  const [gridRef, visible] = useInView()
  return (
    <div id={`category-${category.num}`} className="mb-14">
      {/* Section header */}
      <div className="flex items-center gap-2 sm:gap-3 mb-5 min-w-0">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0"
          style={{ background: `${category.accent}18`, border: `1px solid ${category.accent}40`, backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }}>
          <SI path={category.icon} size={16} style={{ color: category.accent }} />
        </div>
        <h2 className="text-sm sm:text-base font-bold text-white truncate">{category.num}. {category.title}</h2>
        {live > 0 && (
          <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(74,222,128,0.12)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.25)' }}>
            {live} live
          </span>
        )}
        <div className="flex-1 h-px bg-white/8 ml-1 min-w-0" />
      </div>

      {/* Tool cards grid */}
      <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {category.tools.map((tool, i) => (
          <CompactCard key={tool.num} tool={tool} accent={category.accent} onNavigate={onNavigate} index={i} visible={visible} />
        ))}
      </div>
    </div>
  )
}

/* ── Compact tool card ───────────────────────────────────── */

function CompactCard({ tool, accent, onNavigate, index, visible }: {
  tool: Tool; accent: string; onNavigate: (page: string) => void; index: number; visible: boolean
}) {
  const clickable = tool.shipped && !!tool.page
  return (
    <div
      onClick={clickable ? () => onNavigate(tool.page!) : undefined}
      title={!clickable ? 'Coming soon' : undefined}
      className={`rounded-xl p-3 sm:p-4 flex flex-col gap-2 transition-[transform,box-shadow] duration-200 ${
        clickable
          ? 'cursor-pointer active:scale-[0.98] hover:scale-[1.04] hover:shadow-lg'
          : 'opacity-50 cursor-not-allowed'
      }`}
      style={{
        background: clickable ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.02)',
        border: `1px solid ${clickable ? `rgba(255,255,255,0.1)` : 'rgba(255,255,255,0.05)'}`,
        backdropFilter: 'blur(14px) saturate(1.5)',
        WebkitBackdropFilter: 'blur(14px) saturate(1.5)',
        opacity: visible ? undefined : 0,
        animation: visible ? `fadeSlideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) ${index * 60}ms both` : 'none',
      }}
      onMouseEnter={e => { if (clickable) { const el = e.currentTarget as HTMLElement; el.style.boxShadow = `0 8px 32px ${accent}30, inset 0 0 0 1px ${accent}40`; el.style.background = 'rgba(255,255,255,0.08)' } }}
      onMouseLeave={e => { if (clickable) { const el = e.currentTarget as HTMLElement; el.style.boxShadow = 'none'; el.style.background = 'rgba(255,255,255,0.05)' } }}
    >
      {/* Top row: icon + number + badge */}
      <div className="flex items-start justify-between gap-1">
        <SI path={tool.icon} size={18} style={{ color: clickable ? accent : 'rgba(255,255,255,0.4)' }} />
        <div className="flex items-center gap-1 ml-auto">
          <span className="text-[10px] font-mono text-white/25">#{tool.num}</span>
          {tool.shipped
            ? <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ background: 'rgba(74,222,128,0.18)', color: '#4ade80' }}>Live</span>
            : <span className="text-[10px] font-medium px-1.5 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(255,255,255,0.3)' }}>Soon</span>
          }
        </div>
      </div>
      {/* Title */}
      <div className="text-white text-[13px] font-semibold leading-tight">{tool.title}</div>
      {/* Description */}
      <div className="text-[11px] leading-snug" style={{ color: 'rgba(255,255,255,0.38)' }}>{tool.desc}</div>
    </div>
  )
}

/* ── Terminal typing animation ───────────────────────────── */

type TChar = { ch: string; color: string }

const SCENE: { text: string; color: string }[][] = [
  [{ text: '// DEV Magic Box · your local dev toolkit', color: '#4b5563' }],
  [],
  [
    { text: 'import', color: '#c084fc' }, { text: ' { ', color: '#94a3b8' },
    { text: 'format', color: '#60a5fa' }, { text: ', ', color: '#94a3b8' },
    { text: 'hash', color: '#60a5fa' },   { text: ', ', color: '#94a3b8' },
    { text: 'encode', color: '#60a5fa' }, { text: ' } from ', color: '#94a3b8' },
    { text: "'devmagicbox'", color: '#34d399' },
  ],
  [],
  [{ text: '// 1. Validate & pretty-print JSON', color: '#4b5563' }],
  [
    { text: 'const', color: '#c084fc' }, { text: ' data ', color: '#e2e8f0' },
    { text: '= ', color: '#94a3b8' },   { text: 'format', color: '#60a5fa' },
    { text: '(apiResponse, { indent: ', color: '#94a3b8' },
    { text: '2', color: '#fbbf24' },    { text: ' })', color: '#94a3b8' },
  ],
  [{ text: '//  ✓ Valid JSON · 12 keys · 847 bytes', color: '#4ade80' }],
  [],
  [{ text: '// 2. Hash the payload', color: '#4b5563' }],
  [
    { text: 'const', color: '#c084fc' }, { text: ' sig ', color: '#e2e8f0' },
    { text: '= ', color: '#94a3b8' },   { text: 'hash', color: '#60a5fa' },
    { text: '.sha256(data + secret)', color: '#94a3b8' },
  ],
  [{ text: '//  → "3a7bd3e2360a3d29eea436..."', color: '#60a5fa' }],
  [],
  [{ text: '// 3. Base64-encode for API transit', color: '#4b5563' }],
  [
    { text: 'const', color: '#c084fc' }, { text: ' token ', color: '#e2e8f0' },
    { text: '= ', color: '#94a3b8' },   { text: 'encode', color: '#60a5fa' },
    { text: '.base64url(sig)', color: '#94a3b8' },
  ],
  [{ text: '//  ✓ Ready · nothing left the browser', color: '#4ade80' }],
]

function flattenScene(): TChar[] {
  const out: TChar[] = []
  SCENE.forEach((line, li) => {
    line.forEach(seg => { for (const ch of seg.text) out.push({ ch, color: seg.color }) })
    if (li < SCENE.length - 1) out.push({ ch: '\n', color: '' })
  })
  return out
}

function charDelay(ch: string): number {
  if (ch === '\n') return 160 + Math.random() * 240
  if (ch === ' ')  return 18  + Math.random() * 18
  if ('(){}[].,:;'.includes(ch)) return 55 + Math.random() * 35
  return 36 + Math.random() * 28
}

function TerminalWindow() {
  const flat = useMemo(flattenScene, [])
  const [cursor, setCursor] = useState(0)

  useEffect(() => {
    if (cursor >= flat.length) {
      const t = setTimeout(() => setCursor(0), 2800)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setCursor(c => c + 1), charDelay(flat[cursor].ch))
    return () => clearTimeout(t)
  }, [cursor, flat])

  const lines: TChar[][] = [[]]
  for (const c of flat.slice(0, cursor)) {
    if (c.ch === '\n') lines.push([])
    else lines[lines.length - 1].push(c)
  }

  return (
    <div className="rounded-2xl overflow-hidden flex-shrink-0 shadow-2xl hidden lg:block"
      style={{ width: 460, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(20px) saturate(1.6)', WebkitBackdropFilter: 'blur(20px) saturate(1.6)' }}>
      <div className="flex items-center gap-2 px-4 py-3"
        style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <span className="w-3 h-3 rounded-full bg-red-500/80" />
        <span className="w-3 h-3 rounded-full bg-yellow-400/80" />
        <span className="w-3 h-3 rounded-full bg-green-500/80" />
        <span className="ml-3 text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>devmagicbox.ts</span>
      </div>
      <div className="py-4 font-mono text-[13px] leading-[1.7]" style={{ minHeight: 272 }}>
        {lines.map((line, i) => (
          <div key={i} className="flex items-start px-4 hover:bg-white/[0.02]">
            <span className="select-none mr-4 text-right shrink-0"
              style={{ color: '#374151', minWidth: 20, fontSize: 11, paddingTop: 2 }}>{i + 1}</span>
            <span>
              {line.map((c, j) => <span key={j} style={{ color: c.color }}>{c.ch}</span>)}
              {i === lines.length - 1 && <span className="terminal-cursor" />}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Shared helpers ──────────────────────────────────────── */

/** Inline SVG icon from a heroicons path string */
function SI({ path, size = 20, style }: { path: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} fill="none" stroke="currentColor" viewBox="0 0 24 24"
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={path} />
    </svg>
  )
}


