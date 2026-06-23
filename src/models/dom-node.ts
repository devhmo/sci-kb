// ============================================================================
// DomNode — Lossless DOM tree representation
// ============================================================================

export type NodeType = 1 | 3 | 8 | 10

export type SemanticType =
  | 'article-root' | 'section-container' | 'section-header' | 'section-content'
  | 'table' | 'table-row' | 'table-cell' | 'table-header'
  | 'tooltip-link' | 'dictionary-popup' | 'reference-citation' | 'reference-list' | 'reference-item'
  | 'image' | 'infobox-cave' | 'infobox-merkspruch' | 'infobox-wichtig' | 'infobox-unwichtig'
  | 'highlight-leitwort' | 'highlight-imppact' | 'internal-link' | 'external-link'
  | 'collapsible-section' | 'sidebar' | 'breadcrumb' | 'dosage-entity'
  | 'navigation' | 'toolbar' | 'text' | 'heading' | 'paragraph' | 'list' | 'list-item'
  | 'inline-container' | 'layout' | 'svg' | 'script' | 'style'
  | 'button' | 'input' | 'form' | 'link' | 'anchor' | 'unknown'

export interface DomNode {
  id: string
  tagName: string
  nodeType: NodeType
  textContent?: string
  attributes: Record<string, string>
  classes: string[]
  id_attr?: string
  style?: string
  ariaAttributes: Record<string, string>
  role?: string
  dataAttributes: Record<string, string>
  parentId?: string
  children: DomNode[]
  childCount: number
  depth: number
  outerHtml: string
  innerHtml: string
  indexInParent: number
  path: string
  semanticType?: SemanticType
  sectionId?: string
}

export interface DomTreeStats {
  totalNodes: number
  elementNodes: number
  textNodes: number
  commentNodes: number
  maxDepth: number
  totalAttributes: number
  uniqueClasses: number
  uniqueIds: number
}

let nodeIdCounter = 0
export function generateNodeId(): string { return `dn_${++nodeIdCounter}` }
export function resetNodeIdCounter(): void { nodeIdCounter = 0 }
