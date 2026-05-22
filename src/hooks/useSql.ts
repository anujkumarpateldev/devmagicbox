import { useState, useMemo } from 'react'
import { format } from 'sql-formatter'

export type SqlDialect = 'sql' | 'mysql' | 'postgresql' | 'sqlite' | 'tsql' | 'bigquery'

export const SQL_DIALECTS: { value: SqlDialect; label: string }[] = [
  { value: 'sql',        label: 'Standard SQL' },
  { value: 'mysql',      label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite',     label: 'SQLite' },
  { value: 'tsql',       label: 'T-SQL (SQL Server)' },
  { value: 'bigquery',   label: 'BigQuery' },
]

const SAMPLE = `SELECT u.id, u.name, u.email, COUNT(o.id) AS order_count, SUM(o.total) AS total_spent FROM users u LEFT JOIN orders o ON o.user_id = u.id WHERE u.created_at > '2024-01-01' AND u.status = 'active' GROUP BY u.id, u.name, u.email HAVING COUNT(o.id) > 0 ORDER BY total_spent DESC LIMIT 50;`

export function useSql() {
  const [input, setInput] = useState(SAMPLE)
  const [dialect, setDialect] = useState<SqlDialect>('sql')
  const [tabWidth, setTabWidth] = useState(2)

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: '', error: null }
    try {
      const result = format(input, {
        language: dialect,
        tabWidth,
        keywordCase: 'upper',
        identifierCase: 'preserve',
        linesBetweenQueries: 1,
      })
      return { output: result, error: null }
    } catch (e: unknown) {
      return { output: '', error: (e as Error).message }
    }
  }, [input, dialect, tabWidth])

  return { input, setInput, dialect, setDialect, tabWidth, setTabWidth, output, error }
}
