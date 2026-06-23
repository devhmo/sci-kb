// ============================================================================
// InfoBox — Cave, Merkspruch, Wichtig, Unwichtig boxes
// ============================================================================

import { AlertTriangle, Lightbulb, Star, Info } from 'lucide-react'

type InfoBoxType = 'cave' | 'merkspruch' | 'wichtig' | 'unwichtig' | 'unknown'

interface InfoBoxProps {
  type: InfoBoxType
  children: React.ReactNode
}

const config: Record<InfoBoxType, { icon: React.ReactNode; borderColor: string; bgColor: string; textColor: string }> = {
  cave: {
    icon: <AlertTriangle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />,
    borderColor: 'border-red-500',
    bgColor: 'bg-red-50',
    textColor: 'text-red-900',
  },
  merkspruch: {
    icon: <Lightbulb size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />,
    borderColor: 'border-blue-500',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-900',
  },
  wichtig: {
    icon: <Star size={16} className="text-yellow-500 flex-shrink-0 mt-0.5" />,
    borderColor: 'border-yellow-400',
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-900',
  },
  unwichtig: {
    icon: <Info size={16} className="text-gray-400 flex-shrink-0 mt-0.5" />,
    borderColor: 'border-gray-400',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
  },
  unknown: {
    icon: <Info size={16} className="text-gray-400 flex-shrink-0 mt-0.5" />,
    borderColor: 'border-gray-300',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
  },
}

export default function InfoBox({ type, children }: InfoBoxProps) {
  const c = config[type] || config.unknown

  return (
    <div className={`border-l-4 ${c.borderColor} ${c.bgColor} p-4 my-4 rounded-r-lg`}>
      <div className={`flex gap-2.5 ${c.textColor}`}>
        {c.icon}
        <div className="text-sm leading-relaxed flex-1 [&_strong]:font-semibold [&_ul]:mt-2 [&_li]:mb-1">
          {children}
        </div>
      </div>
    </div>
  )
}

/**
 * Detect InfoBox type from CSS classes.
 */
export function detectInfoBoxType(classes: string[]): InfoBoxType {
  if (classes.includes('cave')) return 'cave'
  if (classes.includes('merkspruch')) return 'merkspruch'
  if (classes.includes('wichtig')) return 'wichtig'
  if (classes.includes('unwichtig')) return 'unwichtig'
  return 'unknown'
}
