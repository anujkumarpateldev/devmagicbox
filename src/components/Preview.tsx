import { type RefObject } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'

interface Props {
  content: string
  scrollRef?: RefObject<HTMLDivElement | null>
  onScroll?: React.UIEventHandler<HTMLDivElement>
}

export default function Preview({ content, scrollRef, onScroll }: Props) {
  return (
    <div className="h-full flex flex-col overflow-hidden preview-pane">
      <div className="px-3 py-1.5 text-xs font-medium text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 uppercase tracking-wider no-print">
        Preview
      </div>
      <div
        ref={scrollRef}
        onScroll={onScroll}
        className="flex-1 overflow-y-auto px-8 py-6 bg-slate-50 dark:bg-slate-900 preview-scroll"
      >
        <article className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-semibold prose-code:before:content-none prose-code:after:content-none">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[[rehypeHighlight, { detect: false, ignoreMissing: true }]]}
          >
            {content}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  )
}
