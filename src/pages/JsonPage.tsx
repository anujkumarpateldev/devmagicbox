import { useState, useRef, useCallback } from 'react'
import JsonEditor from '../components/JsonEditor'
import JsonPreview from '../components/JsonPreview'
import JsonToolbar from '../components/JsonToolbar'
import SplitPane from '../components/SplitPane'
import { useJson } from '../hooks/useJson'

interface Props {
  onHome: () => void
}

export default function JsonPage({ onHome }: Props) {
  const [darkMode, setDarkMode] = useState(false)
  const { raw, parsed, error, isValid, stats, filename, setRaw, format, minify, loadFile, downloadFile } = useJson()

  // Scroll sync (same pattern as MD editor)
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
    if (file && (file.name.endsWith('.json') || file.type === 'application/json')) {
      loadFile(file)
    }
  }, [loadFile])

  return (
    <div
      className={darkMode ? 'dark' : ''}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <div className="flex flex-col h-screen" style={{ background: 'linear-gradient(160deg, #1a2535 0%, #1e2d42 60%, #1a2535 100%)' }}>
        <JsonToolbar
          filename={filename}
          isValid={isValid}
          darkMode={darkMode}
          onHome={onHome}
          onFileSelect={loadFile}
          onDownload={downloadFile}
          onFormat={format}
          onMinify={minify}
          onToggleDark={() => setDarkMode(d => !d)}
        />
        <SplitPane
          left={
            <JsonEditor
              value={raw}
              darkMode={darkMode}
              onChange={setRaw}
              onViewCreated={handleEditorViewCreated}
            />
          }
          right={
            <JsonPreview
              parsed={parsed}
              error={error}
              isValid={isValid}
              stats={stats}
              raw={raw}
              scrollRef={previewScrollEl}
              onScroll={handlePreviewScroll}
            />
          }
        />
      </div>
    </div>
  )
}

