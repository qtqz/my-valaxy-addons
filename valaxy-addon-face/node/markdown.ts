/**
 * 最小的 markdown-it 结构类型，避免把 markdown-it 变成插件的直接依赖。
 * 回调参数使用宽松类型，保证与 markdown-it 的 RuleInline 兼容。
 */
interface MarkdownItLike {
  inline: {
    ruler: {
      before: (
        beforeName: string,
        ruleName: string,
        fn: (state: any, silent: boolean) => boolean,
        options?: any,
      ) => void
    }
  }
}

const FACE_SYNTAX = ':face['
const ALLOWED_ATTRS = new Set(['alt', 'size', 'suffix'])

function escapeAttr(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function parseAttrs(src: string, start: number) {
  if (src[start] !== '{')
    return null

  const close = src.indexOf('}', start + 1)
  if (close < 0)
    return null

  const inner = src.slice(start + 1, close)
  const attrs: Record<string, string> = {}
  const matcher = /([a-z][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s}]+))/gi
  let match: RegExpExecArray | null

  while ((match = matcher.exec(inner))) {
    const key = match[1].toLowerCase()
    if (ALLOWED_ATTRS.has(key))
      attrs[key] = match[2] ?? match[3] ?? match[4] ?? ''
  }

  return { attrs, end: close + 1 }
}

/**
 * 把 `:face[表情包:表情名]`（可选 `{size=... suffix=... alt=...}`）转换为 `<AFace>` 组件。
 */
export function faceMarkdownPlugin(md: MarkdownItLike) {
  md.inline.ruler.before('link', 'valaxy_addon_face', (state, silent) => {
    const start = state.pos
    if (!state.src.startsWith(FACE_SYNTAX, start))
      return false

    const contentStart = start + FACE_SYNTAX.length
    const close = state.src.indexOf(']', contentStart)
    if (close < 0)
      return false

    const face = state.src.slice(contentStart, close).trim()
    // 表情值不允许空白，避免误吞正文
    if (!face || /\s/.test(face))
      return false

    let end = close + 1
    let attrs: Record<string, string> = {}
    if (state.src[end] === '{') {
      const parsed = parseAttrs(state.src, end)
      if (parsed) {
        attrs = parsed.attrs
        end = parsed.end
      }
    }

    if (!silent) {
      const htmlAttrs = [
        `face="${escapeAttr(face)}"`,
        ...Object.entries(attrs).map(([key, value]) => `${key}="${escapeAttr(value)}"`),
      ].join(' ')
      const token = state.push('html_inline', '', 0)
      token.content = `<AFace ${htmlAttrs} />`
    }

    state.pos = end
    return true
  })
}
