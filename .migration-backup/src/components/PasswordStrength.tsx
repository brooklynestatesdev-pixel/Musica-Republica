'use client'

function score(pw: string): { level: number; label: string; color: string } {
  if (!pw) return { level: 0, label: '', color: '' }
  let pts = 0
  if (pw.length >= 8)  pts++
  if (pw.length >= 12) pts++
  if (/[A-Z]/.test(pw)) pts++
  if (/[0-9]/.test(pw)) pts++
  if (/[^A-Za-z0-9]/.test(pw)) pts++

  if (pts <= 1) return { level: 1, label: 'Weak',   color: '#ef4444' }
  if (pts <= 3) return { level: 2, label: 'Medium',  color: '#f59e0b' }
  return          { level: 3, label: 'Strong',  color: '#22c55e' }
}

export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null
  const { level, label, color } = score(password)

  return (
    <div className="mt-2.5 space-y-1.5">
      <div className="flex gap-1.5">
        {[1, 2, 3].map(i => (
          <div
            key={i}
            className="flex-1 h-1 rounded-full transition-all duration-300"
            style={{ background: i <= level ? color : 'rgba(30,36,69,0.9)' }}
          />
        ))}
      </div>
      <p className="text-xs font-medium transition-colors duration-200" style={{ color }}>
        {label} password
      </p>
    </div>
  )
}
