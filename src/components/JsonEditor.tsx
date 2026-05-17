import CodeMirror from '@uiw/react-codemirror'
import { json } from '@codemirror/lang-json'
import { EditorView } from '@codemirror/view'
import { oneDark } from '@codemirror/theme-one-dark'

interface Props {
  value: string
  darkMode: boolean
  onChange: (value: string) => void
  onViewCreated?: (scrollDOM: HTMLElement) => void
}

const lightTheme = EditorView.theme({
  '&': { backgroundColor: '#ffffff', height: '100%' },
  '.cm-scroller': { fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: '14px', lineHeight: '1.7' },
  '.cm-content': { padding: '16px' },
  '.cm-focused': { outline: 'none' },
})

export default function JsonEditor({ value, darkMode, onChange, onViewCreated }: Props) {
  return (
    <div className="h-full overflow-hidden flex flex-col no-print">
      <div className="px-3 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider">
        Editor
      </div>
      <div className="flex-1 overflow-hidden">
        <CodeMirror
          value={value}
          height="100%"
          extensions={[json(), EditorView.lineWrapping, darkMode ? oneDark : lightTheme]}
          theme={darkMode ? 'dark' : 'light'}
          onChange={onChange}
          style={{ height: '100%' }}
          onCreateEditor={(view) => onViewCreated?.(view.scrollDOM)}
          basicSetup={{
            lineNumbers: true,
            foldGutter: true,
            dropCursor: false,
            allowMultipleSelections: false,
            indentOnInput: true,
            bracketMatching: true,
            closeBrackets: true,
          }}
        />
      </div>
    </div>
  )
}
