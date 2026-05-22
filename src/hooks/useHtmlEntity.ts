import { useState, useMemo } from 'react'

export type HtmlEntityDirection = 'encode' | 'decode'
export type HtmlEntityMode     = 'named' | 'numeric'

const NAMED_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  ' ': '&nbsp;',
  '©': '&copy;',
  '®': '&reg;',
  '™': '&trade;',
  '€': '&euro;',
  '£': '&pound;',
  '¥': '&yen;',
  '≠': '&ne;',
  '≤': '&le;',
  '≥': '&ge;',
}

function encodeEntities(text: string, mode: HtmlEntityMode): string {
  if (mode === 'named') {
    return text.replace(/[&<>"' ©®™€£¥≠≤≥]/g, ch => NAMED_MAP[ch] ?? ch)
  }
  return text.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`)
}

function decodeEntities(html: string): string {
  const el = document.createElement('textarea')
  el.innerHTML = html
  return el.value
}

const SAMPLE_ENCODE = `<div class="greeting">Hello, "World"! It's a <b>beautiful</b> day & night. Copyright © 2026.</div>`
const SAMPLE_DECODE = `&lt;div class=&quot;greeting&quot;&gt;Hello, &quot;World&quot;! It&#39;s a &lt;b&gt;beautiful&lt;/b&gt; day &amp; night.&lt;/div&gt;`

export const COMMON_ENTITIES = [
  { char: '&',    named: '&amp;',    numeric: '&#38;'  },
  { char: '<',    named: '&lt;',     numeric: '&#60;'  },
  { char: '>',    named: '&gt;',     numeric: '&#62;'  },
  { char: '"',    named: '&quot;',   numeric: '&#34;'  },
  { char: "'",    named: '&#39;',    numeric: '&#39;'  },
  { char: ' ', named: '&nbsp;', numeric: '&#160;' },
  { char: '©', named: '&copy;', numeric: '&#169;' },
  { char: '®', named: '&reg;',  numeric: '&#174;' },
  { char: '™', named: '&trade;',numeric: '&#8482;'},
  { char: '€', named: '&euro;', numeric: '&#8364;'},
]

export function useHtmlEntity() {
  const [direction, setDirection] = useState<HtmlEntityDirection>('encode')
  const [mode,      setMode]      = useState<HtmlEntityMode>('named')
  const [input,     setInput]     = useState(SAMPLE_ENCODE)

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: null }
    try {
      const out = direction === 'encode' ? encodeEntities(input, mode) : decodeEntities(input)
      return { output: out, error: null }
    } catch (e: unknown) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, direction, mode])

  const swap = () => {
    const next: HtmlEntityDirection = direction === 'encode' ? 'decode' : 'encode'
    setDirection(next)
    if (!error && output) setInput(output)
    else setInput(next === 'encode' ? SAMPLE_ENCODE : SAMPLE_DECODE)
  }

  return { direction, setDirection, mode, setMode, input, setInput, output, error, swap }
}
