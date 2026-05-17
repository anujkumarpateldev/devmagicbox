import CodeMirror from '@uiw/react-codemirror'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { languages } from '@codemirror/language-data'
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

const baseExtensions = [
  markdown({ base: markdownLanguage, codeLanguages: languages }),
  EditorView.lineWrapping,
]

export default function Editor({ value, darkMode, onChange, onViewCreated }: Props) {
  return (
    <div className="h-full overflow-hidden flex flex-col no-print">
      <div className="px-3 py-1.5 text-xs font-medium text-gray-400 dark:text-gray-500 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 uppercase tracking-wider">
        Editor
      </div>
      <div className="flex-1 overflow-hidden">
        <CodeMirror
          value={value}
          height="100%"
          extensions={[...baseExtensions, darkMode ? oneDark : lightTheme]}
          theme={darkMode ? 'dark' : 'light'}
          onChange={onChange}
          style={{ height: '100%' }}
          onCreateEditor={(view) => onViewCreated?.(view.scrollDOM)}
          basicSetup={{
            lineNumbers: true,
            foldGutter: false,
            dropCursor: false,
            allowMultipleSelections: false,
            indentOnInput: false,
          }}
        />
      </div>
    </div>
  )
}
