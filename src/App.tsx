import { useState, useCallback, useRef, useEffect } from 'react'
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
import PasswordPage from './pages/PasswordPage'
import XmlPage from './pages/XmlPage'
import YamlPage from './pages/YamlPage'
import SqlPage from './pages/SqlPage'
import UrlEncoderPage from './pages/UrlEncoderPage'
import Base64Page from './pages/Base64Page'
import HtmlEntityPage from './pages/HtmlEntityPage'
import BaseConverterPage from './pages/BaseConverterPage'
import DiffPage from './pages/DiffPage'
import RegexPage from './pages/RegexPage'
import CaseConverterPage from './pages/CaseConverterPage'
import TextInspectorPage from './pages/TextInspectorPage'
import UaParserPage from './pages/UaParserPage'
import QueryStringPage from './pages/QueryStringPage'
import HttpStatusPage from './pages/HttpStatusPage'
import ColorConverterPage from './pages/ColorConverterPage'
import TimestampPage from './pages/TimestampPage'
import CronPage from './pages/CronPage'
import LoremPage from './pages/LoremPage'
import UrlParserPage from './pages/UrlParserPage'
import TimerPage from './pages/TimerPage'
import Toolbar from './components/Toolbar'
import Editor from './components/Editor'
import Preview from './components/Preview'
import SplitPane from './components/SplitPane'
import { useMarkdown } from './hooks/useMarkdown'

type Page = 'home' | 'editor' | 'json' | 'qr' | 'subnet' | 'uuid' | 'jwt' | 'hash' | 'csv' | 'hmac' | 'cipher' | 'password' | 'timestamp' | 'cron' | 'lorem' | 'urlparser' | 'xml' | 'yaml' | 'sql' | 'urlencoder' | 'base64' | 'htmlentity' | 'baseconverter' | 'diff' | 'regex' | 'caseconverter' | 'textinspector' | 'uaparser' | 'querystring' | 'httpstatus' | 'colorconverter' | 'timer'

export default function App() {
  const [page, setPage] = useState<Page>('home')
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => { window.scrollTo(0, 0) }, [page])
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

  if (page === 'password') {
    return <PasswordPage onHome={() => setPage('home')} />
  }

  if (page === 'timestamp') {
    return <TimestampPage onHome={() => setPage('home')} />
  }

  if (page === 'cron') {
    return <CronPage onHome={() => setPage('home')} />
  }

  if (page === 'lorem') {
    return <LoremPage onHome={() => setPage('home')} />
  }

  if (page === 'urlparser') {
    return <UrlParserPage onHome={() => setPage('home')} />
  }

  if (page === 'xml') {
    return <XmlPage onHome={() => setPage('home')} />
  }

  if (page === 'yaml') {
    return <YamlPage onHome={() => setPage('home')} />
  }

  if (page === 'sql') {
    return <SqlPage onHome={() => setPage('home')} />
  }

  if (page === 'urlencoder') {
    return <UrlEncoderPage onHome={() => setPage('home')} />
  }

  if (page === 'base64') {
    return <Base64Page onHome={() => setPage('home')} />
  }

  if (page === 'htmlentity') {
    return <HtmlEntityPage onHome={() => setPage('home')} />
  }

  if (page === 'baseconverter') {
    return <BaseConverterPage onHome={() => setPage('home')} />
  }

  if (page === 'diff') {
    return <DiffPage onHome={() => setPage('home')} />
  }

  if (page === 'regex') {
    return <RegexPage onHome={() => setPage('home')} />
  }

  if (page === 'caseconverter') {
    return <CaseConverterPage onHome={() => setPage('home')} />
  }

  if (page === 'textinspector') {
    return <TextInspectorPage onHome={() => setPage('home')} />
  }

  if (page === 'uaparser') {
    return <UaParserPage onHome={() => setPage('home')} />
  }

  if (page === 'querystring') {
    return <QueryStringPage onHome={() => setPage('home')} />
  }

  if (page === 'httpstatus') {
    return <HttpStatusPage onHome={() => setPage('home')} />
  }

  if (page === 'colorconverter') {
    return <ColorConverterPage onHome={() => setPage('home')} />
  }

  if (page === 'timer') {
    return <TimerPage onHome={() => setPage('home')} />
  }

  return (
    <div
      className={darkMode ? 'dark' : ''}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="flex flex-col h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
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

