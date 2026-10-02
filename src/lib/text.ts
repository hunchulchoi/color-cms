export function lexicalText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const node = value as { text?: string; children?: unknown[]; root?: unknown }
  return [
    node.text || '',
    lexicalText(node.root),
    ...(node.children || []).map(lexicalText),
  ].join(' ')
}
