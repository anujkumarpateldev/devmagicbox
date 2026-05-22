import { useState, useMemo } from 'react'
import * as yaml from 'js-yaml'

export type Direction = 'yaml-to-json' | 'json-to-yaml'

const SAMPLE_YAML = `# Example service configuration
name: my-service
version: "1.0.0"
settings:
  debug: false
  port: 3000
  database:
    host: localhost
    name: mydb
    pool: 5
features:
  - authentication
  - logging
  - metrics
tags:
  env: production
  team: platform`

export function useYamlJson() {
  const [direction, setDirection] = useState<Direction>('yaml-to-json')
  const [input, setInput] = useState(SAMPLE_YAML)

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: null }
    try {
      if (direction === 'yaml-to-json') {
        const obj = yaml.load(input)
        return { output: JSON.stringify(obj, null, 2), error: null }
      } else {
        const obj = JSON.parse(input)
        return { output: yaml.dump(obj, { indent: 2, lineWidth: 80, quotingType: '"', forceQuotes: false }), error: null }
      }
    } catch (e: unknown) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, direction])

  const swap = () => {
    if (!error && output) setInput(output)
    setDirection(d => (d === 'yaml-to-json' ? 'json-to-yaml' : 'yaml-to-json'))
  }

  const loadSample = () => {
    setDirection('yaml-to-json')
    setInput(SAMPLE_YAML)
  }

  return { direction, setDirection, input, setInput, output, error, swap, loadSample }
}
