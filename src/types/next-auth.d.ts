import 'next-auth'
import 'next-auth/jwt'

declare module 'next-auth' {
  interface User {
    role: string
    artistId?: string
    artistSlug?: string
    needsProfileComplete?: boolean
  }
  interface Session {
    user: {
      id: string
      email: string
      name: string
      image?: string | null
      role: string
      artistId?: string
      artistSlug?: string
      needsProfileComplete?: boolean
    }
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: string
    artistId?: string
    artistSlug?: string
    needsProfileComplete?: boolean
    image?: string | null
  }
}
