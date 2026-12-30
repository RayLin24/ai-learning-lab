import { useState } from 'react'
import { tokenizePython } from '../lib/pythonHighlight.ts'

export function CodeBlock({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const lines = code.replace(/\n$/, '').split('\n')

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }

  return (
    <div className="code-wrap">
      <div className="code-toolbar">
        <span className="hint">Python · 可直接复制到本地运行</span>
        <button type="button" className="ghost-btn" onClick={() => void copy()}>
          {copied ? '已复制' : '一键复制'}
        </button>
      </div>
      <pre className="code">
        {lines.map((line, index) => (
          <div key={`${index}-${line}`}>
            {tokenizePython(line).map((token, tokenIndex) => (
              <span key={`${tokenIndex}-${token.text}`} className={`tok-${token.kind}`}>
                {token.text}
              </span>
            ))}
            {line.length === 0 ? ' ' : null}
          </div>
        ))}
      </pre>
    </div>
  )
}
