interface Props {
  src: string
  opacity?: number
  position?: string
  gradient?: string
  className?: string
}

export default function CinematicBgImage({
  src,
  opacity = 0.09,
  position = 'center',
  gradient = 'linear-gradient(to bottom, rgba(7,9,26,0.72) 0%, rgba(7,9,26,0.38) 40%, rgba(7,9,26,0.80) 100%)',
  className = '',
}: Props) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden pointer-events-none select-none ${className}`}
      style={{ zIndex: 0 }}
      aria-hidden
    >
      <img
        src={src}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity, objectPosition: position }}
      />
      <div className="absolute inset-0" style={{ background: gradient }} />
    </div>
  )
}
