import { useState, useEffect, useRef } from 'react'
import { format } from 'sql-formatter'
import hljs from 'highlight.js/lib/core'
import sql from 'highlight.js/lib/languages/sql'
import 'highlight.js/styles/github-dark.css'

hljs.registerLanguage('sql', sql)

const SAMPLE_SQL = `SELECT u.id, u.name, u.email, o.order_id, o.total FROM users u INNER JOIN orders o ON u.id = o.user_id WHERE o.status = 'completed' AND o.created_at > '2024-01-01' ORDER BY o.created_at DESC LIMIT 10;`

export default function SqlFormat() {
  const [input, setInput] = useState(SAMPLE_SQL)
  const [output, setOutput] = useState('')
  const [indent, setIndent] = useState(2)
  const [language, setLanguage] = useState('sql')
  const [error, setError] = useState('')
  const [highlightEnabled, setHighlightEnabled] = useState(false)
  const outputRef = useRef(null)

  useEffect(() => {
    if (highlightEnabled && outputRef.current && output && !error) {
      hljs.highlightElement(outputRef.current)
    }
  }, [highlightEnabled, output, error])

  const handleFormat = () => {
    if (!input.trim()) {
      setError('请输入 SQL 语句')
      setOutput('')
      return
    }
    try {
      const formatted = format(input, {
        language,
        indent: ' '.repeat(indent),
        keywordCase: 'upper'
      })
      setOutput(formatted)
      setError('')
    } catch (e) {
      setError(e.message)
      setOutput('')
    }
  }

  const handleCompress = () => {
    if (!input.trim()) {
      setError('请输入 SQL 语句')
      setOutput('')
      return
    }
    try {
      const compressed = input.replace(/\s+/g, ' ').trim()
      setOutput(compressed)
      setError('')
    } catch (e) {
      setError(e.message)
      setOutput('')
    }
  }

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output)
    }
  }

  const handleClear = () => {
    setInput('')
    setOutput('')
    setError('')
  }

  const handleSample = () => {
    setInput(SAMPLE_SQL)
    setOutput('')
    setError('')
  }

  return (
    <div className="app">
      <div className="header">
        <h1>SQL 格式化工具</h1>
        <p>粘贴 SQL 语句，支持格式化美化、压缩、多种 SQL 方言</p>
      </div>

      <div className="toolbar">
        <button className="btn-primary" onClick={handleFormat}>格式化</button>
        <button onClick={handleCompress}>压缩</button>
        <button className="btn-copy" onClick={handleCopy} disabled={!output}>复制结果</button>
        <button className="btn-danger" onClick={handleClear}>清空</button>
        <button onClick={handleSample}>示例</button>
        <button
          className={highlightEnabled ? 'btn-highlight active' : 'btn-highlight'}
          onClick={() => setHighlightEnabled(!highlightEnabled)}
        >
          {highlightEnabled ? '✓ 高亮' : '高亮'}
        </button>
        <select value={language} onChange={e => setLanguage(e.target.value)}>
          <option value="sql">Standard SQL</option>
          <option value="mysql">MySQL</option>
          <option value="postgresql">PostgreSQL</option>
          <option value="mariadb">MariaDB</option>
          <option value="sqlite">SQLite</option>
          <option value="tsql">T-SQL (SQL Server)</option>
          <option value="plsql">PL/SQL (Oracle)</option>
        </select>
        <select value={indent} onChange={e => setIndent(Number(e.target.value))}>
          <option value={2}>缩进: 2 空格</option>
          <option value={4}>缩进: 4 空格</option>
        </select>
      </div>

      <div className="editor-container">
        <div className="panel">
          <div className="panel-header">
            输入
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="在此粘贴 SQL 语句..."
            spellCheck={false}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            输出
          </div>
          {!output && !error ? (
            <pre style={{ color: '#999' }}>输出结果将显示在这里...</pre>
          ) : error ? (
            <div className="error-msg">
              <strong>格式化错误:</strong><br /><br />
              {error}
            </div>
          ) : highlightEnabled ? (
            <pre>
              <code ref={outputRef} className="language-sql">
                {output}
              </code>
            </pre>
          ) : (
            <pre>{output}</pre>
          )}
        </div>
      </div>
    </div>
  )
}
