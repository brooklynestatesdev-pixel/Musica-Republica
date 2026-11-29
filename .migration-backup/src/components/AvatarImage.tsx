'use client'

import { useState } from 'react'

interface AvatarImageProps {
  src?: string | null
  alt: string
  initials?: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export default function AvatarImage({ src, alt, initials, className = '' }: AvatarImageProps) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  const letter = initials?.[0]?.toUpperCase() ?? alt?.[0]?.toUpperCase() ?? '?'

  return (
    <div className={`relative w-full h-full overflow-hidden flex items-center justify-center ${className}`}>
      {showImage ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
          loading="lazy"
        />
      ) : (
        <span
          className="font-bold text-white select-none"
          style={{ fontSize: 'clamp(0.75rem, 40%, 1.5rem)' }}
        >
          {letter}
        </span>
      )}
    </div>
  )
}
