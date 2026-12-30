const KEYWORDS = new Set([
  'and',
  'as',
  'assert',
  'break',
  'class',
  'continue',
  'def',
  'elif',
  'else',
  'except',
  'False',
  'finally',
  'for',
  'from',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'None',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'True',
  'try',
  'while',
  'with',
  'yield',
])

const BUILTINS = new Set([
  'abs',
  'enumerate',
  'float',
  'int',
  'len',
  'list',
  'max',
  'min',
  'print',
  'range',
  'round',
  'sorted',
  'sum',
  'zip',
  'np',
  'torch',
  'nn',
  'F',
])

export type TokenKind = 'kw' | 'fn' | 'str' | 'num' | 'cmt' | 'op' | 'txt'

export interface PyToken {
  kind: TokenKind
  text: string
}

export function tokenizePython(line: string): PyToken[] {
  const tokens: PyToken[] = []
  let i = 0
  while (i < line.length) {
    const ch = line[i]
    if (ch === '#') {
      tokens.push({ kind: 'cmt', text: line.slice(i) })
      break
    }
    if (ch === '"' || ch === "'") {
      const quote = ch
      let j = i + 1
      while (j < line.length && line[j] !== quote) {
        if (line[j] === '\\') j += 1
        j += 1
      }
      tokens.push({ kind: 'str', text: line.slice(i, Math.min(j + 1, line.length)) })
      i = j + 1
      continue
    }
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(line[i + 1] ?? ''))) {
      let j = i + 1
      while (j < line.length && /[0-9._eE+-]/.test(line[j])) j += 1
      tokens.push({ kind: 'num', text: line.slice(i, j) })
      i = j
      continue
    }
    if (/[A-Za-z_\u4e00-\u9fff]/.test(ch)) {
      let j = i + 1
      while (j < line.length && /[A-Za-z0-9_\u4e00-\u9fff]/.test(line[j])) j += 1
      const word = line.slice(i, j)
      const kind: TokenKind = KEYWORDS.has(word) ? 'kw' : BUILTINS.has(word) ? 'fn' : 'txt'
      tokens.push({ kind, text: word })
      i = j
      continue
    }
    if ('=+-*/<>!&|%^~.,:()[]{}'.includes(ch)) {
      tokens.push({ kind: 'op', text: ch })
      i += 1
      continue
    }
    tokens.push({ kind: 'txt', text: ch })
    i += 1
  }
  return tokens
}
