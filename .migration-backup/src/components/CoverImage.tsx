'use client'

import { useState } from 'react'

interface CoverImageProps {
  src?: string | null
  alt: string
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  rounded?: string
}

const MUSIC_NOTE = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="w-2/5 h-2/5 text-mr-purple/40">
    <path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" />
  </svg>
)

const PLACEHOLDER_BG = 'linear-gradient(135deg,rgba(26,42,108,0.55),rgba(124,58,237,0.28))'

export default function CoverImage({ src, alt, className = '', rounded = 'rounded-none' }: CoverImageProps) {
  const [failed, setFailed] = useState(false)

  const showImage = src && !failed

  return (
    <div className={`relative w-full h-full overflow-hidden ${rounded} ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ background: PLACEHOLDER_BG }}
        >
          {MUSIC_NOTE}
        </div>
      )}
    </div>
  )
}

export function CoverImageWithHover({ src, alt, className = '', rounded = 'rounded-none' }: CoverImageProps) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed

  return (
    <div className={`relative w-full h-full overflow-hidden ${rounded} ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ background: PLACEHOLDER_BG }}
        >
          {MUSIC_NOTE}
        </div>
      )}
    </div>
  )
}
