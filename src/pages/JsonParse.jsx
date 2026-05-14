import { useState, useCallback, useEffect, useRef } from 'react'
import hljs from 'highlight.js/lib/core'
import json from 'highlight.js/lib/languages/json'
import 'highlight.js/styles/github-dark.css'

hljs.registerLanguage('json', json)

const SAMPLE_JSON = `{
  "name": "JSON 解析工具",
  "version": "1.0.0",
  "features": ["美化", "压缩", "树形视图", "错误提示"],
  "author": {
    "name": "开发者",
    "email": "dev@example.com"
  },
  "isOpen": true,
  "count": 42,
  "metadata": null
}`

function JsonTreeNode({ keyName, value, level = 0 }) {
  const [collapsed, setCollapsed] = useState(false)

  if (value === null) {
    return (
      <div style={{ paddingLeft: level * 20 }}>
        {keyName !== undefined && <span className="tree-key">"{keyName}": </span>}
        <span className="tree-null">null</span>
      </div>
    )
  }

  if (typeof value === 'string') {
    return (
      <div style={{ paddingLeft: level * 20 }}>
        {keyName !== undefined && <span className="tree-key">"{keyName}": </span>}
        <span className="tree-string">"{value}"</span>
      </div>
    )
  }

  if (typeof value === 'number') {
    return (
      <div style={{ paddingLeft: level * 20 }}>
        {keyName !== undefined && <span className="tree-key">"{keyName}": </span>}
        <span className="tree-number">{String(value)}</span>
      </div>
    )
  }

  if (typeof value === 'boolean') {
    return (
      <div style={{ paddingLeft: level * 20 }}>
        {keyName !== undefined && <span className="tree-key">"{keyName}": </span>}
        <span className="tree-boolean">{String(value)}</span>
      </div>
    )
  }

  const isArray = Array.isArray(value)
  const entries = isArray ? value.map((v, i) => [i, v]) : Object.entries(value)
  const openBracket = isArray ? '[' : '{'
  const closeBracket = isArray ? ']' : '}'

  return (
    <div style={{ paddingLeft: level * 20 }}>
      <span className="tree-toggle" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? '▶' : '▼'}
      </span>
      {keyName !== undefined && <span className="tree-key">"{keyName}": </span>}
      <span className="tree-bracket">{openBracket}</span>
      {collapsed ? (
        <span className="tree-bracket"> ...{entries.length} items {closeBracket}</span>
      ) : (
        <>
          {entries.map(([k, v]) => (
            <JsonTreeNode key={k} keyName={isArray ? undefined : k} value={v} level={level + 1} />
          ))}
          <div style={{ paddingLeft: (level + 1) * 20 }}>
            <span className="tree-bracket">{closeBracket}</span>
          </div>
        </>
      )}
    </div>
  )
}

export default function JsonParse() {
  const [input, setInput] = useState(SAMPLE_JSON)
  const [indent, setIndent] = useState(2)
  const [viewMode, setViewMode] = useState('formatted')
  const [highlightEnabled, setHighlightEnabled] = useState(false)
  const outputRef = useRef(null)

  const parseResult = useCallback(() => {
    if (!input.trim()) return { valid: false, error: '请输入 JSON 内容', data: null }
    try {
      const data = JSON.parse(input)
      return { valid: true, error: null, data }
    } catch (e) {
      return { valid: false, error: e.message, data: null }
    }
  }, [input])

  const result = parseResult()

  useEffect(() => {
    if (highlightEnabled && outputRef.current && result.valid && viewMode === 'formatted') {
      hljs.highlightElement(outputRef.current)
    }
  }, [highlightEnabled, result.valid, result.data, indent, viewMode])

  const handleFormat = () => {
    if (result.valid) {
      setInput(JSON.stringify(result.data, null, indent))
    }
  }

  const handleCompress = () => {
    if (result.valid) {
      setInput(JSON.stringify(result.data))
    }
  }

  const handleClear = () => {
    setInput('')
  }

  const handleCopy = () => {
    if (result.valid) {
      const text = viewMode === 'formatted'
        ? JSON.stringify(result.data, null, indent)
        : JSON.stringify(result.data)
      navigator.clipboard.writeText(text)
    }
  }

  const handleRemoveBackslash = () => {
    setInput(input.replace(/\\/g, ''))
  }

  const handleEscape = () => {
    if (!input.trim()) return
    setInput(input.split('\n').map(line => JSON.stringify(line).slice(1, -1)).join('\n'))
  }

  const handleUnescape = () => {
    if (!input.trim()) return
    setInput(input.split('\n').map(line => {
      try {
        return JSON.parse('"' + line + '"')
      } catch {
        return line
      }
    }).join('\n'))
  }

  const handleSample = () => {
    setInput(SAMPLE_JSON)
  }

  return (
    <div className="app">
      <div className="header">
        <h1>JSON 解析工具</h1>
        <p>粘贴 JSON 数据，支持格式化美化、压缩、树形结构查看</p>
      </div>

      <div className="toolbar">
        <button className="btn-primary" onClick={handleFormat}>美化</button>
        <button onClick={handleCompress}>压缩</button>
        <button onClick={handleRemoveBackslash}>去除反斜杠</button>
        <button onClick={handleEscape}>转义</button>
        <button onClick={handleUnescape}>去转义</button>
        <button className="btn-copy" onClick={handleCopy}>复制结果</button>
        <button className="btn-danger" onClick={handleClear}>清空</button>
        <button onClick={handleSample}>示例</button>
        <button
          className={highlightEnabled ? 'btn-highlight active' : 'btn-highlight'}
          onClick={() => setHighlightEnabled(!highlightEnabled)}
        >
          {highlightEnabled ? '✓ 高亮' : '高亮'}
        </button>
        <select value={indent} onChange={e => setIndent(Number(e.target.value))}>
          <option value={2}>缩进: 2 空格</option>
          <option value={4}>缩进: 4 空格</option>
          <option value={8}>缩进: Tab</option>
        </select>
        <select value={viewMode} onChange={e => setViewMode(e.target.value)}>
          <option value="formatted">格式化视图</option>
          <option value="tree">树形视图</option>
        </select>
      </div>

      <div className="editor-container">
        <div className="panel">
          <div className="panel-header">
            输入
            {input.trim() && (
              <span className={`status ${result.valid ? 'valid' : 'invalid'}`}>
                {result.valid ? '✓ 有效' : '✗ 无效'}
              </span>
            )}
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="在此粘贴 JSON 数据..."
            spellCheck={false}
          />
        </div>

        <div className="panel">
          <div className="panel-header">
            输出
            {result.valid && (
              <span style={{ fontWeight: 400, fontSize: 12, color: '#999' }}>
                {viewMode === 'tree' ? '树形视图' : '格式化视图'}
              </span>
            )}
          </div>
          {!input.trim() ? (
            <pre style={{ color: '#999' }}>输出结果将显示在这里...</pre>
          ) : !result.valid ? (
            <div className="error-msg">
              <strong>解析错误:</strong><br /><br />
              {result.error}
            </div>
          ) : viewMode === 'tree' ? (
            <div className="tree-view">
              <JsonTreeNode value={result.data} />
            </div>
          ) : highlightEnabled ? (
            <pre>
              <code ref={outputRef} className="language-json">
                {JSON.stringify(result.data, null, indent)}
              </code>
            </pre>
          ) : (
            <pre>{JSON.stringify(result.data, null, indent)}</pre>
          )}
        </div>
      </div>
    </div>
  )
}
