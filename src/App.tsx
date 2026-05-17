import { useState, useCallback, useRef } from 'react'
import HomePage from './pages/HomePage'
import JsonPage from './pages/JsonPage'
import QrPage from './pages/QrPage'
import SubnetPage from './pages/SubnetPage'
import UuidPage from './pages/UuidPage'
import JwtPage from './pages/JwtPage'
import HashPage from './pages/HashPage'
import CsvPage from './pages/CsvPage'
import HmacPage from './pages/HmacPage'
import CipherPage from './pages/CipherPage'
import Toolbar from './components/Toolbar'
import Editor from './components/Editor'
import Preview from './components/Preview'
import SplitPane from './components/SplitPane'
import { useMarkdown } from './hooks/useMarkdown'

type Page = 'home' | 'editor' | 'json' | 'qr' | 'subnet' | 'uuid' | 'jwt' | 'hash' | 'csv' | 'hmac' | 'cipher'

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [darkMode, setDarkMode] = useState(false)
  const { markdown, filename, wordCount, charCount, setMarkdown, loadFile, downloadFile } = useMarkdown()

  const editorScrollDOM = useRef<HTMLElement | null>(null)
  const previewScrollEl = useRef<HTMLDivElement>(null)
  const isSyncing = useRef(false)

  const handleEditorViewCreated = useCallback((scrollDOM: HTMLElement) => {
    editorScrollDOM.current = scrollDOM
    scrollDOM.addEventListener('scroll', () => {
      if (isSyncing.current) return
      const target = previewScrollEl.current
      if (!target) return
      const pct = scrollDOM.scrollTop / (scrollDOM.scrollHeight - scrollDOM.clientHeight) || 0
      isSyncing.current = true
      target.scrollTop = pct * (target.scrollHeight - target.clientHeight)
      requestAnimationFrame(() => { isSyncing.current = false })
    })
  }, [])

  const handlePreviewScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (isSyncing.current) return
    const el = e.currentTarget
    const scrollDOM = editorScrollDOM.current
    if (!scrollDOM) return
    const pct = el.scrollTop / (el.scrollHeight - el.clientHeight) || 0
    isSyncing.current = true
    scrollDOM.scrollTop = pct * (scrollDOM.scrollHeight - scrollDOM.clientHeight)
    requestAnimationFrame(() => { isSyncing.current = false })
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file && (file.name.endsWith('.md') || file.type === 'text/markdown')) {
      loadFile(file)
      setPage('editor')
    }
  }, [loadFile])

  if (page === 'home') {
    return (
      <HomePage
        onLaunchEditor={() => setPage('editor')}
        onLaunchJson={() => setPage('json')}
        onNavigate={(p) => setPage(p as Page)}
      />
    )
  }

  if (page === 'json') {
    return <JsonPage onHome={() => setPage('home')} />
  }

  if (page === 'qr') {
    return <QrPage onHome={() => setPage('home')} />
  }

  if (page === 'subnet') {
    return <SubnetPage onHome={() => setPage('home')} />
  }

  if (page === 'uuid') {
    return <UuidPage onHome={() => setPage('home')} />
  }

  if (page === 'jwt') {
    return <JwtPage onHome={() => setPage('home')} />
  }

  if (page === 'hash') {
    return <HashPage onHome={() => setPage('home')} />
  }

  if (page === 'csv') {
    return <CsvPage onHome={() => setPage('home')} />
  }

  if (page === 'hmac') {
    return <HmacPage onHome={() => setPage('home')} />
  }

  if (page === 'cipher') {
    return <CipherPage onHome={() => setPage('home')} />
  }

  return (
    <div
      className={darkMode ? 'dark' : ''}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-900">
        <Toolbar
          filename={filename}
          wordCount={wordCount}
          charCount={charCount}
          darkMode={darkMode}
          onFileSelect={loadFile}
          onDownload={downloadFile}
          onToggleDark={() => setDarkMode((d) => !d)}
          onHome={() => setPage('home')}
        />
        <SplitPane
          left={
            <Editor
              value={markdown}
              darkMode={darkMode}
              onChange={setMarkdown}
              onViewCreated={handleEditorViewCreated}
            />
          }
          right={
            <Preview
              content={markdown}
              scrollRef={previewScrollEl}
              onScroll={handlePreviewScroll}
            />
          }
        />
      </div>
    </div>
  )
}
