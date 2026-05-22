import { useState, useMemo } from 'react'

export type XmlMode = 'pretty' | 'minify' | 'tree'

export interface XmlNode {
  type: 'element' | 'text' | 'comment' | 'cdata'
  name?: string
  attrs?: Record<string, string>
  children?: XmlNode[]
  value?: string
}

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function prettyNode(node: Node, depth: number): string {
  const pad = '  '.repeat(depth)
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.textContent?.trim() ?? ''
    return t ? `${pad}${esc(t)}` : ''
  }
  if (node.nodeType === Node.COMMENT_NODE) {
    return `${pad}<!-- ${node.textContent} -->`
  }
  if (node.nodeType === Node.CDATA_SECTION_NODE) {
    return `${pad}<![CDATA[${node.textContent}]]>`
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element
    const attrs = Array.from(el.attributes).map(a => ` ${a.name}="${esc(a.value)}"`).join('')
    const kids = Array.from(el.childNodes).map(c => prettyNode(c, depth + 1)).filter(Boolean)
    if (kids.length === 0) return `${pad}<${el.tagName}${attrs} />`
    if (kids.length === 1 && el.childNodes[0].nodeType === Node.TEXT_NODE) {
      const t = el.childNodes[0].textContent?.trim() ?? ''
      return t ? `${pad}<${el.tagName}${attrs}>${esc(t)}</${el.tagName}>` : `${pad}<${el.tagName}${attrs} />`
    }
    return [`${pad}<${el.tagName}${attrs}>`, ...kids, `${pad}</${el.tagName}>`].join('\n')
  }
  if (node.nodeType === Node.DOCUMENT_NODE) {
    return Array.from(node.childNodes).map(c => prettyNode(c, 0)).filter(Boolean).join('\n')
  }
  return ''
}

function minifyNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return esc(node.textContent?.trim() ?? '')
  if (node.nodeType === Node.COMMENT_NODE) return ''
  if (node.nodeType === Node.CDATA_SECTION_NODE) return `<![CDATA[${node.textContent}]]>`
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element
    const attrs = Array.from(el.attributes).map(a => ` ${a.name}="${esc(a.value)}"`).join('')
    const inner = Array.from(el.childNodes).map(minifyNode).join('')
    return inner ? `<${el.tagName}${attrs}>${inner}</${el.tagName}>` : `<${el.tagName}${attrs}/>`
  }
  if (node.nodeType === Node.DOCUMENT_NODE) return Array.from(node.childNodes).map(minifyNode).join('')
  return ''
}

function domToTree(node: Node): XmlNode | null {
  if (node.nodeType === Node.TEXT_NODE) {
    const t = node.textContent?.trim() ?? ''
    return t ? { type: 'text', value: t } : null
  }
  if (node.nodeType === Node.COMMENT_NODE) return { type: 'comment', value: node.textContent ?? '' }
  if (node.nodeType === Node.CDATA_SECTION_NODE) return { type: 'cdata', value: node.textContent ?? '' }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element
    const attrs: Record<string, string> = {}
    Array.from(el.attributes).forEach(a => { attrs[a.name] = a.value })
    const children = Array.from(el.childNodes).map(domToTree).filter((n): n is XmlNode => n !== null)
    return { type: 'element', name: el.tagName, attrs, children }
  }
  return null
}

const SAMPLE = `<?xml version="1.0" encoding="UTF-8"?>
<bookstore>
  <book category="fiction">
    <title lang="en">The Great Gatsby</title>
    <author>F. Scott Fitzgerald</author>
    <year>1925</year>
    <price>9.99</price>
  </book>
  <book category="science">
    <title lang="en">A Brief History of Time</title>
    <author>Stephen Hawking</author>
    <year>1988</year>
    <price>14.99</price>
  </book>
</bookstore>`

export function useXml() {
  const [input, setInput] = useState(SAMPLE)
  const [mode, setMode] = useState<XmlMode>('pretty')

  const { output, error, tree } = useMemo(() => {
    if (!input.trim()) return { output: '', error: null, tree: null }
    const parser = new DOMParser()
    const doc = parser.parseFromString(input, 'text/xml')
    const pe = doc.querySelector('parsererror')
    if (pe) return { output: '', error: pe.textContent?.trim() ?? 'Invalid XML', tree: null }

    const hasDecl = input.trimStart().startsWith('<?xml')
    const decl = hasDecl ? '<?xml version="1.0" encoding="UTF-8"?>\n' : ''

    const nonDecl = (n: Node) =>
      !(n.nodeType === Node.PROCESSING_INSTRUCTION_NODE && (n as ProcessingInstruction).target === 'xml')

    if (mode === 'pretty') {
      const body = Array.from(doc.childNodes).filter(nonDecl).map(n => prettyNode(n, 0)).filter(Boolean).join('\n')
      return { output: decl + body, error: null, tree: null }
    }
    if (mode === 'minify') {
      const body = Array.from(doc.childNodes).filter(nonDecl).map(minifyNode).join('')
      return { output: body, error: null, tree: null }
    }
    // tree
    const rootEl = Array.from(doc.childNodes).find(n => n.nodeType === Node.ELEMENT_NODE)
    const treeRoot = rootEl ? domToTree(rootEl) : null
    return { output: '', error: null, tree: treeRoot }
  }, [input, mode])

  return { input, setInput, mode, setMode, output, error, tree }
}
