import { useState, useCallback } from 'react'

const DEFAULT_CONTENT = `# Welcome to DEV Magic Box

Upload a \`.md\` file or start editing here.

## Features

- **Live preview** — see changes as you type
- **File upload** — drag & drop or click to open a \`.md\` file
- **Download** — save your edited file back to disk
- **Dark mode** — easy on the eyes

## Example

\`\`\`ts
const greet = (name: string) => \`Hello, \${name}!\`
console.log(greet('DEV Magic Box'))
\`\`\`

> Tip: Drag the divider to resize the editor and preview panes.
`

export interface MarkdownState {
  markdown: string
  filename: string
  wordCount: number
  charCount: number
}

export interface MarkdownActions {
  setMarkdown: (text: string) => void
  loadFile: (file: File) => void
  downloadFile: () => void
}

export function useMarkdown(): MarkdownState & MarkdownActions {
  const [markdown, setMarkdownRaw] = useState(DEFAULT_CONTENT)
  const [filename, setFilename] = useState('untitled.md')

  const setMarkdown = useCallback((text: string) => {
    setMarkdownRaw(text)
  }, [])

  const loadFile = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result
      if (typeof text === 'string') {
        setMarkdownRaw(text)
        setFilename(file.name)
      }
    }
    reader.readAsText(file)
  }, [])

  const downloadFile = useCallback(() => {
    const blob = new Blob([markdown], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }, [markdown, filename])

  const words = markdown.trim() === '' ? 0 : markdown.trim().split(/\s+/).length
  const chars = markdown.length

  return {
    markdown,
    filename,
    wordCount: words,
    charCount: chars,
    setMarkdown,
    loadFile,
    downloadFile,
  }
}
