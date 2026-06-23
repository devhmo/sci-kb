// ============================================================================
// HTML Renderer — Converts raw HTML into React components
// Replaces dangerouslySetInnerHTML with interactive component rendering.
// ============================================================================

import { createElement, type ReactNode } from 'react'
import TooltipLink from './TooltipLink'
import DataTable from './DataTable'
import InfoBox, { detectInfoBoxType } from './InfoBox'
import ImageFigure from './ImageFigure'
import InternalLink from './InternalLink'
import ReferenceMarker from './ReferenceMarker'

interface RenderContext {
  onInternalLinkClick?: (slug: string) => void
  onImageClick?: (src: string) => void
  articleSlug?: string
}

/**
 * Parse raw HTML string into React elements.
 * Walks the DOM tree and maps elements to React components.
 */
export function renderHtmlToReact(html: string, context: RenderContext = {}): ReactNode {
  if (!html || !html.trim()) return null

  const parser = new DOMParser()
  const doc = parser.parseFromString(`<div>${html}</div>`, 'text/html')
  const root = doc.body.firstChild as Element

  if (!root) return null

  return renderNode(root, context, 0)
}

function renderNode(node: globalThis.Node, context: RenderContext, depth: number): ReactNode {
  // Text node
  if (node.nodeType === globalThis.Node.TEXT_NODE) {
    const text = node.textContent || ''
    if (!text.trim() && !text.includes(' ')) return null
    return text
  }

  // Comment node — skip
  if (node.nodeType === globalThis.Node.COMMENT_NODE) {
    return null
  }

  // Element node
  if (node.nodeType !== globalThis.Node.ELEMENT_NODE) return null

  const el = node as Element
  const tag = el.tagName.toLowerCase()
  const attrs = extractAttributes(el)
  const children = renderChildren(el, context, depth)

  // === Special component mappings ===

  // InfoBox: cave, merkspruch, wichtig, unwichtig
  if (el.classList.contains('cave') || el.classList.contains('merkspruch') ||
      el.classList.contains('wichtig') || el.classList.contains('unwichtig')) {
    const type = detectInfoBoxType(Array.from(el.classList))
    return createElement(InfoBox, { key: generateKey(depth), type, children })
  }

  // Tooltip link: a.api.tooltip__link
  if (tag === 'a' && el.classList.contains('api') && el.classList.contains('tooltip__link')) {
    const text = el.textContent?.trim() || ''
    const dataType = el.getAttribute('data-type') || 'link'
    const dataContent = el.getAttribute('data-content') || undefined
    const href = el.getAttribute('href') || undefined
    const isSameArticle = el.classList.contains('link--same-article')

    return createElement(TooltipLink, {
      key: generateKey(depth),
      text,
      dataType,
      dataContent,
      href,
      isSameArticle,
    })
  }

  // Internal link: a.link--same-article or a with amboss.com href
  if (tag === 'a' && (el.classList.contains('link--same-article') || (el.getAttribute('href') || '').includes('amboss.com'))) {
    const text = el.textContent?.trim() || ''
    const href = el.getAttribute('href') || ''
    return createElement(InternalLink, {
      key: generateKey(depth),
      text,
      href,
      onClick: context.onInternalLinkClick,
    })
  }

  // Reference citation: sup > a[data-type="Reference"]
  if (tag === 'sup' || (tag === 'a' && el.getAttribute('data-type') === 'Reference')) {
    if (tag === 'sup') {
      const refLink = el.querySelector('a[data-type="Reference"]')
      if (refLink) {
        const index = parseInt(refLink.getAttribute('data-ref-index') || '0', 10)
        return createElement(ReferenceMarker, {
          key: generateKey(depth),
          index: isNaN(index) ? 0 : index,
          text: el.textContent?.trim() || '',
        })
      }
    }
    if (tag === 'a' && el.getAttribute('data-type') === 'Reference') {
      const index = parseInt(el.getAttribute('data-ref-index') || '0', 10)
      return createElement(ReferenceMarker, {
        key: generateKey(depth),
        index: isNaN(index) ? 0 : index,
        text: el.textContent?.trim() || '',
      })
    }
  }

  // Image: img with src
  if (tag === 'img') {
    const src = el.getAttribute('src') || ''
    const alt = el.getAttribute('alt') || ''
    if (src && !src.startsWith('data:')) {
      return createElement(ImageFigure, {
        key: generateKey(depth),
        src,
        alt,
        onClick: context.onImageClick,
      })
    }
  }

  // Table
  if (tag === 'table') {
    const headers: string[] = []
    const rows: string[][] = []

    el.querySelectorAll('th').forEach((th) => {
      headers.push(th.textContent?.trim() || '')
    })

    el.querySelectorAll('tbody tr, tr').forEach((tr) => {
      const cells = tr.querySelectorAll('td')
      if (cells.length === 0) return
      const row: string[] = []
      cells.forEach((td) => row.push(td.textContent?.trim() || ''))
      rows.push(row)
    })

    if (headers.length > 0 || rows.length > 0) {
      return createElement(DataTable, {
        key: generateKey(depth),
        headers,
        rows,
      })
    }
  }

  // Leitwort (key term highlight)
  if (el.classList.contains('leitwort')) {
    return createElement('strong', {
      key: generateKey(depth),
      className: 'leitwort text-gray-900 font-semibold',
    }, children)
  }

  // Imppact highlight
  const imppactClass = Array.from(el.classList).find(c => c.startsWith('imppact'))
  if (imppactClass) {
    const level = parseInt(imppactClass.replace('imppact', ''), 10)
    const colors: Record<number, string> = {
      1: 'text-red-700 font-semibold',
      2: 'text-orange-700 font-semibold',
      3: 'text-orange-600',
      4: 'text-amber-600',
      5: 'text-yellow-600',
      6: 'text-lime-700',
      7: 'text-green-700',
      8: 'text-green-600',
      9: 'text-emerald-700',
    }
    return createElement('span', {
      key: generateKey(depth),
      className: colors[level] || '',
    }, children)
  }

  // Standard HTML elements — passthrough with attributes
  const reactAttrs = buildReactAttributes(attrs, tag)
  return createElement(tag, { key: generateKey(depth), ...reactAttrs }, children)
}

function renderChildren(el: Element, context: RenderContext, depth: number): ReactNode[] | undefined {
  const children: ReactNode[] = []
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = renderNode(el.childNodes[i], context, depth + 1)
    if (child !== null && child !== undefined) {
      children.push(child)
    }
  }
  return children.length > 0 ? children : undefined
}

function extractAttributes(el: Element): Record<string, string> {
  const attrs: Record<string, string> = {}
  for (const attr of Array.from(el.attributes)) {
    attrs[attr.name] = attr.value
  }
  return attrs
}

function buildReactAttributes(attrs: Record<string, string>, tag: string): Record<string, any> {
  const result: Record<string, any> = {}

  for (const [key, value] of Object.entries(attrs)) {
    // Skip event handlers and complex attributes
    if (key.startsWith('on') || key === 'data-content') continue

    // Map class to className
    if (key === 'class') {
      result.className = value
      continue
    }

    // Map for to htmlFor
    if (key === 'for') {
      result.htmlFor = value
      continue
    }

    // Boolean attributes
    if (['disabled', 'checked', 'selected', 'readonly', 'multiple', 'autofocus'].includes(key)) {
      result[key] = true
      continue
    }

    // Style as string (simplified)
    if (key === 'style') {
      result.style = parseInlineStyle(value)
      continue
    }

    result[key] = value
  }

  return result
}

function parseInlineStyle(styleStr: string): Record<string, string> {
  const result: Record<string, string> = {}
  for (const part of styleStr.split(';')) {
    const colonIdx = part.indexOf(':')
    if (colonIdx < 0) continue
    const prop = part.slice(0, colonIdx).trim()
    const value = part.slice(colonIdx + 1).trim()
    if (prop && value) {
      // Convert kebab-case to camelCase
      const camelProp = prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
      result[camelProp] = value
    }
  }
  return result
}

let keyCounter = 0
function generateKey(depth: number): string {
  return `r_${depth}_${++keyCounter}`
}
