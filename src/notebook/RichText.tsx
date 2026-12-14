import { parseInline, type InlineToken } from './formatting'

function renderToken(token: InlineToken, index: number) {
  switch (token.type) {
    case 'bold':
      return <strong key={index}>{token.value}</strong>
    case 'italic':
      return <em key={index}>{token.value}</em>
    case 'del':
      return <del key={index}>{token.value}</del>
    case 'code':
      return <code key={index}>{token.value}</code>
    case 'mark':
      return <mark key={index}>{token.value}</mark>
    default:
      return <span key={index}>{token.value}</span>
  }
}

export function RichText({ text }: { text: string }) {
  return <>{parseInline(text).map(renderToken)}</>
}
