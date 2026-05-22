import Split from 'react-split'
import { useState, useEffect } from 'react'

interface Props {
  left: React.ReactNode
  right: React.ReactNode
  leftLabel?: string
  rightLabel?: string
}

export default function SplitPane({ left, right, leftLabel = 'Input', rightLabel = 'Preview' }: Props) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768)
  const [activeTab, setActiveTab] = useState<'left' | 'right'>('left')

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    setIsMobile(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  if (isMobile) {
    return (
      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="flex border-b border-slate-200 dark:border-slate-700 shrink-0 bg-white dark:bg-gray-900">
          {(['left', 'right'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                activeTab === tab
                  ? 'text-indigo-600 dark:text-indigo-400 border-b-2 border-indigo-500'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              {tab === 'left' ? leftLabel : rightLabel}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-hidden">
          {activeTab === 'left' ? left : right}
        </div>
      </div>
    )
  }

  return (
    <Split
      className="flex flex-1 overflow-hidden split"
      sizes={[50, 50]}
      minSize={200}
      gutterSize={6}
      snapOffset={0}
    >
      <div className="overflow-hidden border-r border-slate-200 dark:border-slate-700">
        {left}
      </div>
      <div className="overflow-hidden">
        {right}
      </div>
    </Split>
  )
}
