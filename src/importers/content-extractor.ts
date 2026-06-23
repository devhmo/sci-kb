// ============================================================================
// Content Extractor — DomNode-based section content extraction
// Replaces regex-based approach with reliable DOM tree walking.
// ============================================================================

import type { DomNode } from '../models/dom-node'

export interface ExtractedSection {
  id: string
  title: string
  level: 1 | 2 | 3
  isExpanded: boolean
  condensedLevel: 'none' | 'step-1' | 'step-2'
  contentHtml: string
  children: ExtractedSection[]
}

/**
 * Extract the full section tree from a parsed DOM document.
 * Uses the sidebar navigation to discover section structure,
 * then extracts content from the corresponding sections in the article body.
 */
export function extractSectionsFromHtml(html: string): ExtractedSection[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  // Step 1: Build section tree from sidebar navigation
  const navBar = doc.querySelector('[data-e2e-test-id="nav-bar"]')
  if (!navBar) return []

  const sections: ExtractedSection[] = []
  const topItems = navBar.querySelectorAll(':scope > li')

  for (const li of Array.from(topItems)) {
    const section = parseNavSection(doc, li)
    if (section) sections.push(section)
  }

  return sections
}

function parseNavSection(doc: Document, li: Element): ExtractedSection | null {
  const link = li.querySelector(':scope a')
  if (!link) return null

  const title = link.textContent?.trim() || ''
  if (!title) return null

  const href = link.getAttribute('href') || ''
  const anchorId = href.includes('#') ? href.slice(href.indexOf('#') + 1) : ''
  const testId = li.getAttribute('data-e2e-test-id') || ''
  const sectionId = testId || anchorId

  const isExpanded = !li.classList.contains('condensed-hidden') &&
                     !li.classList.contains('condensed-hidden-step1')

  let condensedLevel: 'none' | 'step-1' | 'step-2' = 'none'
  if (li.classList.contains('condensed-hidden-step1')) condensedLevel = 'step-1'
  else if (li.classList.contains('condensed-hidden')) condensedLevel = 'step-2'

  // Extract content for this section from the article body
  const contentHtml = extractSectionContent(doc, sectionId, anchorId)

  // Parse children
  const children: ExtractedSection[] = []
  for (const childList of Array.from(li.querySelectorAll(':scope > ol, :scope > ul'))) {
    for (const childLi of Array.from(childList.querySelectorAll(':scope > li'))) {
      const child = parseSubsection(doc, childLi)
      if (child) children.push(child)
    }
  }

  return {
    id: sectionId,
    title,
    level: 1,
    isExpanded,
    condensedLevel,
    contentHtml,
    children,
  }
}

function parseSubsection(doc: Document, li: Element): ExtractedSection | null {
  const link = li.querySelector(':scope a')
  if (!link) return null

  const title = link.textContent?.trim() || ''
  if (!title) return null

  const href = link.getAttribute('href') || ''
  const anchorId = href.includes('#') ? href.slice(href.indexOf('#') + 1) : ''
  const testId = li.getAttribute('data-e2e-test-id') || ''
  const sectionId = testId || anchorId

  const isExpanded = !li.classList.contains('condensed-hidden') &&
                     !li.classList.contains('condensed-hidden-step1')

  let condensedLevel: 'none' | 'step-1' | 'step-2' = 'none'
  if (li.classList.contains('condensed-hidden-step1')) condensedLevel = 'step-1'
  else if (li.classList.contains('condensed-hidden')) condensedLevel = 'step-2'

  const isSubsection = li.classList.contains('da40ddcfaa7e54bc--h2Subsection')
  const level = isSubsection ? 3 : 2

  const contentHtml = extractSectionContent(doc, sectionId, anchorId)

  // Parse deeper children
  const children: ExtractedSection[] = []
  for (const childList of Array.from(li.querySelectorAll(':scope > ol, :scope > ul'))) {
    for (const childLi of Array.from(childList.querySelectorAll(':scope > li'))) {
      const child = parseSubSubsection(doc, childLi)
      if (child) children.push(child)
    }
  }

  return { id: sectionId, title, level: level as 1 | 2 | 3, isExpanded, condensedLevel, contentHtml, children }
}

function parseSubSubsection(doc: Document, li: Element): ExtractedSection | null {
  const link = li.querySelector(':scope a')
  if (!link) return null

  const title = link.textContent?.trim() || ''
  if (!title) return null

  const href = link.getAttribute('href') || ''
  const anchorId = href.includes('#') ? href.slice(href.indexOf('#') + 1) : ''
  const sectionId = anchorId || title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

  const isExpanded = !li.classList.contains('condensed-hidden') &&
                     !li.classList.contains('condensed-hidden-step1')

  let condensedLevel: 'none' | 'step-1' | 'step-2' = 'none'
  if (li.classList.contains('condensed-hidden-step1')) condensedLevel = 'step-1'
  else if (li.classList.contains('condensed-hidden')) condensedLevel = 'step-2'

  const contentHtml = extractSectionContent(doc, sectionId, anchorId)

  return { id: sectionId, title, level: 3, isExpanded, condensedLevel, contentHtml, children: [] }
}

/**
 * Extract the HTML content for a section by its ID.
 * Tries multiple strategies:
 * 1. Find by data-e2e-test-id matching the section name
 * 2. Find by anchor ID
 * 3. Find by section element ID
 */
function extractSectionContent(doc: Document, sectionId: string, anchorId: string): string {
  // Strategy 1: Find the section by data-e2e-test-id
  const sectionEl = doc.querySelector(`[data-e2e-test-id="${sectionId}"]`)
  if (sectionEl) {
    const contentContainer = sectionEl.querySelector('[data-e2e-test-id="section-content-is-shown"]')
    if (contentContainer) return contentContainer.innerHTML

    // Try to find the content area after the header
    const header = sectionEl.querySelector('[data-e2e-test-id="particle-header"]')
    if (header) {
      // Get all siblings after the header
      let html = ''
      let sibling = header.nextElementSibling
      while (sibling) {
        html += sibling.outerHTML || sibling.innerHTML || ''
        sibling = sibling.nextElementSibling
      }
      if (html.trim()) return html
    }

    // Fallback: return the section's own content (minus the header)
    return sectionEl.innerHTML
  }

  // Strategy 2: Find by anchor ID
  if (anchorId) {
    const anchorEl = doc.getElementById(anchorId)
    if (anchorEl) {
      // Walk up to find the section container
      const section = anchorEl.closest('section') || anchorEl.closest('[data-e2e-test-id]')
      if (section) {
        const content = section.querySelector('[data-e2e-test-id="section-content-is-shown"]')
        if (content) return content.innerHTML
        return section.innerHTML
      }
      return anchorEl.innerHTML
    }
  }

  // Strategy 3: Try finding by section element ID
  const byId = doc.querySelector(`section[id="${sectionId}"]`)
  if (byId) {
    const content = byId.querySelector('[data-e2e-test-id="section-content-is-shown"]')
    if (content) return content.innerHTML
    return byId.innerHTML
  }

  return ''
}

/**
 * Extract all images from the article HTML.
 */
export function extractImages(html: string): Array<{ src: string; alt: string; section: string }> {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const images: Array<{ src: string; alt: string; section: string }> = []

  doc.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || ''
    if (!src || src.startsWith('data:')) return

    const alt = img.getAttribute('alt') || ''
    const section = img.closest('[data-e2e-test-id]')?.getAttribute('data-e2e-test-id') || 'unknown'

    images.push({ src, alt, section })
  })

  return images
}

/**
 * Extract all references from the article HTML.
 */
export function extractReferences(html: string): Array<{
  index: number
  authors: string
  title: string
  journal?: string
  year?: number
  doi?: string
}> {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const refs: Array<{ index: number; authors: string; title: string; journal?: string; year?: number; doi?: string }> = []

  const refSection = doc.querySelector('[data-e2e-test-id="References"]')
  if (!refSection) return refs

  const refItems = refSection.querySelectorAll('[data-e2e-test-id="reference-list-item"]')
  refItems.forEach((item, i) => {
    const text = item.textContent?.trim() || ''
    refs.push({
      index: i + 1,
      authors: text.split('.')[0] || '',
      title: text.split('.').slice(1, 2).join('.').trim() || text,
      journal: undefined,
      year: undefined,
      doi: undefined,
    })
  })

  return refs
}

/**
 * Extract all tables from the article HTML.
 */
export function extractTables(html: string): Array<{
  id: string
  section: string
  headers: string[]
  rows: string[][]
  caption?: string
}> {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const tables: Array<{ id: string; section: string; headers: string[]; rows: string[][]; caption?: string }> = []

  doc.querySelectorAll('table').forEach((table, i) => {
    const section = table.closest('[data-e2e-test-id]')?.getAttribute('data-e2e-test-id') || 'unknown'

    // Extract headers
    const headers: string[] = []
    table.querySelectorAll('th').forEach((th) => {
      headers.push(th.textContent?.trim() || '')
    })

    // Extract rows
    const rows: string[][] = []
    table.querySelectorAll('tbody tr, tr').forEach((tr) => {
      const cells = tr.querySelectorAll('td')
      if (cells.length === 0) return // Skip header rows
      const row: string[] = []
      cells.forEach((td) => row.push(td.textContent?.trim() || ''))
      rows.push(row)
    })

    // Caption
    const caption = table.querySelector('caption')?.textContent?.trim()

    tables.push({
      id: `table_${i + 1}`,
      section,
      headers,
      rows,
      caption,
    })
  })

  return tables
}

/**
 * Extract all tooltip links from the article HTML.
 */
export function extractTooltipLinks(html: string): Array<{
  text: string
  dataType: string
  dataContent?: string
  href?: string
  isSameArticle: boolean
  section: string
}> {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  const links: Array<{
    text: string
    dataType: string
    dataContent?: string
    href?: string
    isSameArticle: boolean
    section: string
  }> = []

  doc.querySelectorAll('a.api.tooltip__link, a[data-type="link"], a[data-type="bonus"]').forEach((a) => {
    const text = a.textContent?.trim() || ''
    const dataType = a.getAttribute('data-type') || ''
    const dataContent = a.getAttribute('data-content') || undefined
    const href = a.getAttribute('href') || undefined
    const isSameArticle = a.classList.contains('link--same-article')
    const section = a.closest('[data-e2e-test-id]')?.getAttribute('data-e2e-test-id') || 'unknown'

    links.push({ text, dataType, dataContent, href, isSameArticle, section })
  })

  return links
}
