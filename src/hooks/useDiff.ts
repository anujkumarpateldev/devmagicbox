import { useState, useMemo } from 'react'
import { diffLines } from 'diff'

export interface DiffLine {
  text:    string
  type:    'added' | 'removed' | 'unchanged'
  lineNum: { a: number | null; b: number | null }
}

const SAMPLE_A = `function greet(name) {
  const message = "Hello, " + name;
  console.log(message);
  return message;
}

const users = ["Alice", "Bob", "Charlie"];
users.forEach(greet);`

const SAMPLE_B = `function greet(name, greeting = "Hello") {
  const message = \`\${greeting}, \${name}!\`;
  console.log(message);
  return message;
}

const users = ["Alice", "Bob", "Charlie", "Diana"];
users.forEach(u => greet(u));`

export function useDiff() {
  const [left,  setLeft]  = useState(SAMPLE_A)
  const [right, setRight] = useState(SAMPLE_B)

  const { lines, stats } = useMemo(() => {
    const changes = diffLines(left, right)
    const result: DiffLine[] = []
    let lineA = 1, lineB = 1

    for (const change of changes) {
      const texts = change.value.replace(/\n$/, '').split('\n')
      for (const text of texts) {
        if (change.added) {
          result.push({ text, type: 'added',     lineNum: { a: null, b: lineB++ } })
        } else if (change.removed) {
          result.push({ text, type: 'removed',   lineNum: { a: lineA++, b: null } })
        } else {
          result.push({ text, type: 'unchanged', lineNum: { a: lineA++, b: lineB++ } })
        }
      }
    }

    const added     = result.filter(l => l.type === 'added').length
    const removed   = result.filter(l => l.type === 'removed').length
    const unchanged = result.filter(l => l.type === 'unchanged').length
    return { lines: result, stats: { added, removed, unchanged } }
  }, [left, right])

  return { left, setLeft, right, setRight, lines, stats }
}
