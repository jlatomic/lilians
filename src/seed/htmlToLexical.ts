type InlineNode = { text: string; format: number; link?: { url: string; newTab: boolean } }

type LexicalNode = Record<string, unknown> & { type: string }

const FLAGS: Record<string, number> = { bold: 1, italic: 2, strikethrough: 4, underline: 8, code: 16, subscript: 32, superscript: 64 }

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&aacute;': 'á',
  '&eacute;': 'é',
  '&iacute;': 'í',
  '&oacute;': 'ó',
  '&uacute;': 'ú',
  '&ntilde;': 'ñ',
  '&Aacute;': 'Á',
  '&Eacute;': 'É',
  '&Iacute;': 'Í',
  '&Oacute;': 'Ó',
  '&Uacute;': 'Ú',
  '&Ntilde;': 'Ñ',
  '&uuml;': 'ü',
  '&Uuml;': 'Ü',
  '&ordf;': 'ª',
  '&ordm;': 'º',
  '&euro;': '€',
  '&hellip;': '…',
  '&laquo;': '«',
  '&raquo;': '»',
}

const decode = (text: string): string =>
  text
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&[a-zA-Z]+;/g, (entity) => ENTITIES[entity] ?? entity)

const textNode = (inline: InlineNode): LexicalNode => ({
  type: 'text',
  text: inline.text,
  format: inline.format,
  style: '',
  mode: 'normal',
  detail: 0,
  version: 1,
})

const wrapInline = (inline: InlineNode): LexicalNode[] =>
  inline.link
    ? [
        {
          type: 'link',
          fields: { linkType: 'custom', url: inline.link.url, newTab: inline.link.newTab },
          format: '',
          indent: 0,
          version: 3,
          direction: null,
          children: [textNode(inline)],
        },
      ]
    : [textNode(inline)]

const block = (type: string, children: LexicalNode[], extra: Record<string, unknown> = {}): LexicalNode => ({
  type,
  format: '',
  indent: 0,
  version: 1,
  direction: null,
  children,
  ...extra,
})

export type LexicalValue = {
  root: {
    type: string
    children: { type: string; version: number; [key: string]: unknown }[]
    direction: 'ltr' | 'rtl' | null
    format: '' | 'left' | 'start' | 'center' | 'right' | 'end' | 'justify'
    indent: number
    version: number
  }
  [key: string]: unknown
}

/**
 * Convierte HTML sencillo (p, div, h1-h6, br, strong, em, u, s, a, ul, ol, li) al formato JSON de Lexical.
 */
export const htmlToLexical = (html: string): LexicalValue => {
  const root: LexicalNode[] = []
  let list: { listType: 'bullet' | 'number'; tag: 'ul' | 'ol'; items: LexicalNode[] } | null = null
  let current: LexicalNode[] = []
  let inline: InlineNode[] = []
  let link: InlineNode['link']
  let format = 0

  const flushInline = () => {
    for (const node of inline) current.push(...wrapInline(node))
    inline = []
  }

  const flushBlock = (type = 'paragraph', tag?: string) => {
    flushInline()
    if (current.length === 0) return
    if (list) {
      list.items.push(block('listitem', current, { value: list.items.length + 1, tag: 'li', style: '' }))
    } else if (type === 'heading') {
      root.push(block('heading', current, { tag: tag ?? 'h2' }))
    } else {
      root.push(block('paragraph', current))
    }
    current = []
  }

  const closeList = () => {
    flushBlock()
    if (list && list.items.length) {
      root.push(block('list', list.items, { listType: list.listType, tag: list.tag, start: 1, style: '' }))
    }
    list = null
  }

  const tokens = html.match(/<\/?[a-zA-Z0-9]+[^>]*>|[^<]+|<[^>]*>/g) ?? []
  for (const token of tokens) {
    const text = /^([^<]+)$/.exec(token)
    if (text) {
      const value = decode(text[1])
      if (value) inline.push({ text: value, format, link })
      continue
    }
    const tag = /^<\/?([a-zA-Z0-9]+)/.exec(token)?.[1]?.toLowerCase()
    if (!tag) continue
    const isClosing = token.startsWith('</')
    const attrs = token.slice(tag.length + 1, -1)

    if (isClosing) {
      switch (tag) {
        case 'strong':
        case 'b':
          format &= ~FLAGS.bold
          break
        case 'em':
        case 'i':
          format &= ~FLAGS.italic
          break
        case 'u':
          format &= ~FLAGS.underline
          break
        case 's':
        case 'del':
          format &= ~FLAGS.strikethrough
          break
        case 'a':
          link = undefined
          break
        case 'p':
        case 'div':
          flushBlock('paragraph')
          break
        case 'h1':
        case 'h2':
        case 'h3':
        case 'h4':
        case 'h5':
        case 'h6':
          flushBlock('heading', tag)
          break
        case 'li':
          flushBlock()
          break
        case 'ul':
        case 'ol':
          closeList()
          break
      }
      continue
    }

    switch (tag) {
      case 'br':
        flushInline()
        current.push({ type: 'linebreak', version: 1 })
        break
      case 'p':
      case 'div':
        if (inline.length || current.length) flushBlock('paragraph')
        break
      case 'h1':
      case 'h2':
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6':
        flushBlock('paragraph')
        break
      case 'ul':
      case 'ol':
        closeList()
        list = { listType: tag === 'ol' ? 'number' : 'bullet', tag: tag === 'ol' ? 'ol' : 'ul', items: [] }
        break
      case 'li':
        flushBlock()
        break
      case 'strong':
      case 'b':
        format |= FLAGS.bold
        break
      case 'em':
      case 'i':
        format |= FLAGS.italic
        break
      case 'u':
        format |= FLAGS.underline
        break
      case 's':
      case 'del':
        format |= FLAGS.strikethrough
        break
      case 'a': {
        const href = /href=["']([^"']+)["']/.exec(attrs)?.[1]
        if (href) link = { url: decode(href), newTab: /target=["']_blank["']/i.test(attrs) }
        break
      }
    }
  }
  closeList()
  flushInline()
  if (current.length) root.push(block('paragraph', current))

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: null,
      children: root as LexicalValue['root']['children'],
    },
  }
}
