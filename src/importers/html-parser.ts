import type { Section } from '@/store/articleStore'

export interface ParsedArticle {
  id: string
  slug: string
  title: string
  breadcrumbs: string[]
  sections: Section[]
  rawHtml: string
  lastUpdated?: string
}

/**
 * Parse AMBOSS HTML into a ParsedArticle structure.
 * Extracts the sidebar navigation to build the section tree,
 * and preserves the raw HTML for rendering.
 */
export function parseAmbossHtml(html: string, slug: string): ParsedArticle {
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  // Extract title
  const titleEl =
    doc.querySelector('[data-e2e-test-id="outline-title"]') ||
    doc.querySelector('.headerTitle') ||
    doc.querySelector('h1')
  const title = titleEl?.textContent?.trim() || 'Untitled Article'

  // Extract breadcrumbs
  const breadcrumbs: string[] = []
  const breadcrumbEls = doc.querySelectorAll('[data-e2e-test-id*="breadcrumb"]')
  breadcrumbEls.forEach((el) => {
    const text = el.textContent?.trim()
    if (text) breadcrumbs.push(text)
  })

  // Extract last updated
  const lastUpdatedEl = doc.querySelector('[data-e2e-test-id="last-update-date"]')
  const lastUpdated = lastUpdatedEl?.textContent?.trim()

  // Extract section tree from the sidebar navigation
  const sections = extractSectionTree(doc)

  return {
    id: `article_${slug}`,
    slug,
    title,
    breadcrumbs,
    sections,
    rawHtml: html,
    lastUpdated,
  }
}

function extractSectionTree(doc: Document): Section[] {
  const sections: Section[] = []

  // Find the article outline nav bar
  const navBar = doc.querySelector('[data-e2e-test-id="nav-bar"]')
  if (!navBar) return sections

  const listItems = navBar.querySelectorAll(':scope > li')

  for (const li of Array.from(listItems)) {
    const section = parseNavItem(li)
    if (section) sections.push(section)
  }

  return sections
}

function parseNavItem(li: Element): Section | null {
  const link = li.querySelector(':scope a')
  if (!link) return null

  const href = link.getAttribute('href') || ''
  const title = link.textContent?.trim() || ''
  if (!title) return null

  // Extract section ID from href (anchor)
  const hashIdx = href.indexOf('#')
  const anchorId = hashIdx >= 0 ? href.slice(hashIdx + 1) : ''

  // Use the test ID as section ID
  const testId = li.getAttribute('data-e2e-test-id') || ''
  const sectionId = testId || anchorId || slugify(title)

  // Check expand state
  const isExpanded = !li.classList.contains('condensed-hidden') &&
                     !li.classList.contains('condensed-hidden-step1')

  // Detect condensed level
  let condensedLevel: 'none' | 'step-1' | 'step-2' = 'none'
  if (li.classList.contains('condensed-hidden-step1')) condensedLevel = 'step-1'
  else if (li.classList.contains('condensed-hidden')) condensedLevel = 'step-2'

  // Parse children (subsections)
  const children: Section[] = []
  const childLists = li.querySelectorAll(':scope > ol, :scope > ul')
  for (const childList of Array.from(childLists)) {
    const childItems = childList.querySelectorAll(':scope > li')
    for (const childLi of Array.from(childItems)) {
      const childSection = parseSubsectionItem(childLi)
      if (childSection) children.push(childSection)
    }
  }

  return {
    id: sectionId,
    title,
    level: 1,
    isExpanded,
    condensedLevel,
    hasSubsections: children.length > 0,
    children,
    href: anchorId ? `#${anchorId}` : '',
  }
}

function parseSubsectionItem(li: Element): Section | null {
  const link = li.querySelector(':scope a')
  if (!link) return null

  const href = link.getAttribute('href') || ''
  const title = link.textContent?.trim() || ''
  if (!title) return null

  const hashIdx = href.indexOf('#')
  const anchorId = hashIdx >= 0 ? href.slice(hashIdx + 1) : ''
  const testId = li.getAttribute('data-e2e-test-id') || ''
  const sectionId = testId || anchorId || slugify(title)

  const isExpanded = !li.classList.contains('condensed-hidden') &&
                     !li.classList.contains('condensed-hidden-step1')

  let condensedLevel: 'none' | 'step-1' | 'step-2' = 'none'
  if (li.classList.contains('condensed-hidden-step1')) condensedLevel = 'step-1'
  else if (li.classList.contains('condensed-hidden')) condensedLevel = 'step-2'

  // Check for level-3 subsections
  const children: Section[] = []
  const subLists = li.querySelectorAll(':scope > ol, :scope > ul')
  for (const subList of Array.from(subLists)) {
    const subItems = subList.querySelectorAll(':scope > li')
    for (const subLi of Array.from(subItems)) {
      const subSection = parseSubSubsectionItem(subLi)
      if (subSection) children.push(subSection)
    }
  }

  // Determine level based on class
  const isLevel2 = li.classList.contains('da40ddcfaa7e54bc--h2Subsection')
  const level = isLevel2 ? 3 : 2

  return {
    id: sectionId,
    title,
    level: level as 1 | 2 | 3,
    isExpanded,
    condensedLevel,
    hasSubsections: children.length > 0,
    children,
    href: anchorId ? `#${anchorId}` : '',
  }
}

function parseSubSubsectionItem(li: Element): Section | null {
  const link = li.querySelector(':scope a')
  if (!link) return null

  const href = link.getAttribute('href') || ''
  const title = link.textContent?.trim() || ''
  if (!title) return null

  const hashIdx = href.indexOf('#')
  const anchorId = hashIdx >= 0 ? href.slice(hashIdx + 1) : ''
  const sectionId = anchorId || slugify(title)

  const isExpanded = !li.classList.contains('condensed-hidden') &&
                     !li.classList.contains('condensed-hidden-step1')

  let condensedLevel: 'none' | 'step-1' | 'step-2' = 'none'
  if (li.classList.contains('condensed-hidden-step1')) condensedLevel = 'step-1'
  else if (li.classList.contains('condensed-hidden')) condensedLevel = 'step-2'

  return {
    id: sectionId,
    title,
    level: 3,
    isExpanded,
    condensedLevel,
    hasSubsections: false,
    children: [],
    href: anchorId ? `#${anchorId}` : '',
  }
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)
}
