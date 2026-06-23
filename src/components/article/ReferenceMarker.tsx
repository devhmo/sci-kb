// ============================================================================
// Reference Marker — Superscript citation link
// ============================================================================

import { useCallback } from 'react'

interface ReferenceMarkerProps {
  index: number
  text?: string
  onClick?: () => void
}

export default function ReferenceMarker({ index, text, onClick }: ReferenceMarkerProps) {
  const handleClick = useCallback(() => {
    if (onClick) {
      onClick()
    } else {
      // Scroll to references section
      const refSection = document.getElementById('references')
      if (refSection) {
        refSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [onClick])

  return (
    <sup className="text-xs">
      <a
        className="text-blue-600 hover:text-blue-800 cursor-pointer no-underline font-medium"
        onClick={handleClick}
        role="button"
        tabIndex={0}
        title={`Reference ${index}`}
      >
        [{text || index}]
      </a>
    </sup>
  )
}
