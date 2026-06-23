// ============================================================================
// Tooltip Link — Interactive tooltip with hover popup
// ============================================================================

import { useState, useRef, useCallback } from 'react'

interface TooltipLinkProps {
  text: string
  dataType: string
  dataContent?: string
  href?: string
  isSameArticle?: boolean
  children?: React.ReactNode
}

export default function TooltipLink({
  text,
  dataType,
  dataContent,
  href,
  isSameArticle,
  children,
}: TooltipLinkProps) {
  const [showPopup, setShowPopup] = useState(false)
  const [popupPosition, setPopupPosition] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLSpanElement>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  const handleMouseEnter = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => {
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect()
        setPopupPosition({
          top: rect.bottom + window.scrollY + 8,
          left: Math.max(8, rect.left + window.scrollX - 100),
        })
      }
      setShowPopup(true)
    }, 300)
  }, [])

  const handleMouseLeave = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setShowPopup(false), 150)
  }, [])

  const handleClick = useCallback(() => {
    if (href && !isSameArticle) {
      window.open(href, '_blank', 'noopener,noreferrer')
    }
  }, [href, isSameArticle])

  return (
    <span
      ref={triggerRef}
      className="relative inline"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <a
        className="api tooltip__link border-b border-dotted border-current cursor-help no-underline text-inherit hover:text-blue-600 hover:border-blue-600 transition-colors"
        data-type={dataType}
        data-content={dataContent}
        onClick={handleClick}
        role="button"
        tabIndex={0}
      >
        {children || text}
      </a>

      {showPopup && dataContent && (
        <div
          className="tooltip-popup fixed z-50 max-w-sm p-3 bg-white border border-gray-200 rounded-lg shadow-lg text-sm leading-relaxed animate-in fade-in duration-150"
          style={{ top: popupPosition.top, left: popupPosition.left }}
          onMouseEnter={() => { if (timeoutRef.current) clearTimeout(timeoutRef.current) }}
          onMouseLeave={handleMouseLeave}
        >
          <div className="text-gray-700">{dataContent}</div>
          {dataType === 'bonus' && (
            <div className="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-400">
              Dictionary definition
            </div>
          )}
        </div>
      )}
    </span>
  )
}
