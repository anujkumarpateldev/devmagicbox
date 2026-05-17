import Split from 'react-split'

interface Props {
  left: React.ReactNode
  right: React.ReactNode
}

export default function SplitPane({ left, right }: Props) {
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
