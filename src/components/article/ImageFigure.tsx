// ============================================================================
// Image Figure — Image with caption, zoom, and caching support
// ============================================================================

import { useState, useCallback, useEffect, useRef } from 'react'
import { ZoomIn, X, Download } from 'lucide-react'
import { db } from '@/db/database'

interface ImageFigureProps {
  src: string
  alt?: string
  caption?: string
  onClick?: (src: string) => void
}

export default function ImageFigure({ src, alt, caption, onClick }: ImageFigureProps) {
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [cachedSrc, setCachedSrc] = useState<string | null>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  // Try to load from IndexedDB cache first
  useEffect(() => {
    let cancelled = false

    async function checkCache() {
      try {
        const cached = await db.open().then(() =>
          (db as any).imageCache?.where('url')?.equals(src)?.first()
        )
        if (cached && !cancelled) {
          setCachedSrc(cached.blobUrl)
        }
      } catch {
        // Cache not available, use original src
      }
    }

    checkCache()
    return () => { cancelled = true }
  }, [src])

  const handleLoad = useCallback(async () => {
    setLoaded(true)
    // Cache the image as blob in IndexedDB
    try {
      const response = await fetch(src)
      const blob = await response.blob()
      const blobUrl = URL.createObjectURL(blob)
      setCachedSrc(blobUrl)

      // Store in IndexedDB
      try {
        await (db as any).imageCache?.put({ url: src, blob, blobUrl, cachedAt: Date.now() })
      } catch {
        // Cache table might not exist yet
      }
    } catch {
      // CORS or network error — use original src
    }
  }, [src])

  const handleError = useCallback(() => {
    setError(true)
  }, [])

  const handleClick = useCallback(() => {
    if (onClick) onClick(src)
    else setZoomed(true)
  }, [src, onClick])

  const displaySrc = cachedSrc || src

  return (
    <>
      <figure className="my-4 group">
        <div
          className="relative overflow-hidden rounded-lg border border-gray-200 cursor-zoom-in"
          onClick={handleClick}
        >
          {!loaded && !error && (
            <div className="w-full h-48 bg-gray-100 animate-pulse rounded-lg" />
          )}

          {error ? (
            <div className="w-full h-48 bg-gray-50 flex items-center justify-center text-gray-400 text-sm">
              <span>Image failed to load</span>
            </div>
          ) : (
            <img
              ref={imgRef}
              src={displaySrc}
              alt={alt || ''}
              className={`max-w-full h-auto transition-opacity duration-200 ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={handleLoad}
              onError={handleError}
              loading="lazy"
            />
          )}

          {/* Zoom overlay */}
          {loaded && !error && (
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="p-1.5 bg-black/50 rounded-lg">
                <ZoomIn size={16} className="text-white" />
              </div>
            </div>
          )}
        </div>

        {caption && (
          <figcaption className="text-xs text-gray-500 mt-2 px-1">{caption}</figcaption>
        )}
        {alt && !caption && (
          <figcaption className="text-xs text-gray-500 mt-2 px-1">{alt}</figcaption>
        )}
      </figure>

      {/* Zoomed overlay */}
      {zoomed && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setZoomed(false)}
        >
          <button
            onClick={() => setZoomed(false)}
            className="absolute top-4 right-4 p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            <X size={24} className="text-white" />
          </button>
          <img
            src={displaySrc}
            alt={alt || ''}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}
    </>
  )
}
