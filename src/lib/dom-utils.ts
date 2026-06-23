// ============================================================================
// DOM Utilities — Traversal, search, counting
// ============================================================================

import type { DomNode, DomTreeStats, SemanticType } from '../models/dom-node'

export function walkDomTree(root: DomNode, visitor: (node: DomNode) => void): void {
  visitor(root)
  for (const child of root.children) walkDomTree(child, visitor)
}

export function findNodes(root: DomNode, predicate: (node: DomNode) => boolean): DomNode[] {
  const results: DomNode[] = []
  walkDomTree(root, (node) => { if (predicate(node)) results.push(node) })
  return results
}

export function findByTag(root: DomNode, tagName: string): DomNode[] {
  const lower = tagName.toLowerCase()
  return findNodes(root, (n) => n.tagName.toLowerCase() === lower)
}

export function findByClass(root: DomNode, className: string): DomNode[] {
  return findNodes(root, (n) => n.classes.includes(className))
}

export function findByDataAttr(root: DomNode, attr: string, value?: string): DomNode[] {
  return findNodes(root, (n) => {
    const key = attr.startsWith('data-') ? attr : `data-${attr}`
    if (!(key in n.dataAttributes)) return false
    if (value !== undefined) return n.dataAttributes[key] === value
    return true
  })
}

export function findBySemanticType(root: DomNode, type: SemanticType): DomNode[] {
  return findNodes(root, (n) => n.semanticType === type)
}

export function countDomNodes(root: DomNode): DomTreeStats {
  const stats: DomTreeStats = {
    totalNodes: 0, elementNodes: 0, textNodes: 0, commentNodes: 0,
    maxDepth: 0, totalAttributes: 0, uniqueClasses: 0, uniqueIds: 0,
  }
  const classes = new Set<string>()
  const ids = new Set<string>()

  walkDomTree(root, (node) => {
    stats.totalNodes++
    if (node.nodeType === 3) stats.textNodes++
    else if (node.nodeType === 8) stats.commentNodes++
    else stats.elementNodes++
    if (node.depth > stats.maxDepth) stats.maxDepth = node.depth
    stats.totalAttributes += Object.keys(node.attributes).length
    for (const c of node.classes) classes.add(c)
    if (node.id_attr) ids.add(node.id_attr)
  })

  stats.uniqueClasses = classes.size
  stats.uniqueIds = ids.size
  return stats
}

export function countTextLength(root: DomNode): number {
  let total = 0
  walkDomTree(root, (node) => {
    if (node.nodeType === 3 && node.textContent) total += node.textContent.length
  })
  return total
}

export function extractText(root: DomNode): string {
  const parts: string[] = []
  walkDomTree(root, (node) => {
    if (node.nodeType === 3 && node.textContent) parts.push(node.textContent)
  })
  return parts.join('')
}

export function collectAllClasses(root: DomNode): Set<string> {
  const classes = new Set<string>()
  walkDomTree(root, (node) => { for (const c of node.classes) classes.add(c) })
  return classes
}

export function collectAllIds(root: DomNode): Set<string> {
  const ids = new Set<string>()
  walkDomTree(root, (node) => { if (node.id_attr) ids.add(node.id_attr) })
  return ids
}

export function collectAllDataAttributes(root: DomNode): Map<string, Set<string>> {
  const attrs = new Map<string, Set<string>>()
  walkDomTree(root, (node) => {
    for (const [key, value] of Object.entries(node.dataAttributes)) {
      if (!attrs.has(key)) attrs.set(key, new Set())
      attrs.get(key)!.add(value)
    }
  })
  return attrs
}

export function verifyNodeAccounting(root: DomNode): {
  total: number; classified: number; unknown: number; match: boolean
} {
  let total = 0, classified = 0, unknown = 0
  walkDomTree(root, (node) => {
    total++
    if (node.nodeType === 3 || node.nodeType === 8) classified++
    else if (node.semanticType && node.semanticType !== 'unknown') classified++
    else if (node.semanticType === 'unknown') unknown++
  })
  return { total, classified, unknown, match: total === classified + unknown }
}
