import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, artists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

function getBaseUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`
  return 'http://localhost:5000'
}

// Ensure NEXTAUTH_URL is always set to the correct public origin at startup.
// This prevents NextAuth from falling back to http://localhost:5000 which is
// unreachable from the browser in the Replit proxied environment.
if (!process.env.NEXTAUTH_URL && process.env.REPLIT_DEV_DOMAIN) {
  process.env.NEXTAUTH_URL = `https://${process.env.REPLIT_DEV_DOMAIN}`
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email.toLowerCase()))
          .limit(1)

        if (!user) return null

        const valid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!valid) return null

        let artistId: string | undefined
        let artistSlug: string | undefined
        if (user.role === 'artist') {
          const [artist] = await db
            .select()
            .from(artists)
            .where(eq(artists.userId, user.id))
            .limit(1)
          artistId = artist?.id
          artistSlug = artist?.slug
        }

        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          role: user.role,
          artistId,
          artistSlug,
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
        token.artistId = (user as any).artistId
        token.artistSlug = (user as any).artistSlug
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id
        ;(session.user as any).role = token.role
        ;(session.user as any).artistId = token.artistId
        ;(session.user as any).artistSlug = token.artistSlug
      }
      return session
    },
  },
}
