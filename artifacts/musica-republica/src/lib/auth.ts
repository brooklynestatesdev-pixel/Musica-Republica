import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import FacebookProvider from 'next-auth/providers/facebook'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { users, artists, pendingFoundingArtists } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

function getBaseUrl(): string {
  if (process.env.NEXTAUTH_URL) return process.env.NEXTAUTH_URL
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`
  return 'http://localhost:5000'
}

if (!process.env.NEXTAUTH_URL && process.env.REPLIT_DEV_DOMAIN) {
  process.env.NEXTAUTH_URL = `https://${process.env.REPLIT_DEV_DOMAIN}`
}

async function getArtistInfo(userId: string) {
  const [artist] = await db.select().from(artists).where(eq(artists.userId, userId)).limit(1)
  return { artistId: artist?.id, artistSlug: artist?.slug }
}

const oauthProviders = []

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  oauthProviders.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: 'select_account' } },
    })
  )
}

if (process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET) {
  oauthProviders.push(
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    })
  )
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET || process.env.SESSION_SECRET,
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        oneTimeToken: { label: 'One-time token', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null

        // ── One-time token login for previously completed memberships ─────
        if (credentials.oneTimeToken) {
          const [pending] = await db
            .select()
            .from(pendingFoundingArtists)
            .where(eq(pendingFoundingArtists.autoLoginToken, credentials.oneTimeToken))
            .limit(1)

          if (!pending || pending.status !== 'completed') return null
          if (!pending.autoLoginTokenExpiry) return null
          if (new Date(pending.autoLoginTokenExpiry).getTime() < Date.now()) return null
          if (pending.email.toLowerCase() !== credentials.email.toLowerCase()) return null

          // Invalidate token immediately (single use)
          await db.update(pendingFoundingArtists)
            .set({ autoLoginToken: '', autoLoginTokenExpiry: null })
            .where(eq(pendingFoundingArtists.id, pending.id))

          const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, pending.email.toLowerCase()))
            .limit(1)

          if (!user) return null

          const { artistId, artistSlug } = await getArtistInfo(user.id)
          return {
            id: user.id,
            email: user.email,
            name: user.fullName,
            image: user.avatarUrl || null,
            role: user.role,
            artistId,
            artistSlug,
            needsProfileComplete: false,
          }
        }

        // ── Normal email + password login ──────────────────────────────────
        if (!credentials.password) return null

        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email.toLowerCase()))
          .limit(1)

        if (!user || !user.passwordHash) return null

        const valid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!valid) return null

        const { artistId, artistSlug } = user.role === 'artist'
          ? await getArtistInfo(user.id)
          : { artistId: undefined, artistSlug: undefined }

        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          image: user.avatarUrl || null,
          role: user.role,
          artistId,
          artistSlug,
          needsProfileComplete: false,
        }
      },
    }),
    ...oauthProviders,
  ],

  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === 'credentials') return true

      const email = user.email?.toLowerCase()
      if (!email) return false

      try {
        const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1)

        if (!existing) {
          await db.insert(users).values({
            email,
            passwordHash: '',
            fullName: user.name || email.split('@')[0],
            role: 'fan',
            provider: account?.provider ?? 'oauth',
            providerAccountId: user.id ?? '',
            avatarUrl: user.image ?? '',
            needsProfileComplete: true,
          })
        } else if (existing.provider === 'credentials') {
          await db.update(users)
            .set({ providerAccountId: user.id ?? '', avatarUrl: user.image ?? '' })
            .where(eq(users.id, existing.id))
        }

        return true
      } catch (err) {
        console.error('[OAuth signIn error]', err)
        return false
      }
    },

    async jwt({ token, user, account, trigger }) {
      if (trigger === 'update') {
        // update() payloads are client-controlled. Only the signed token's
        // user ID may select the account whose current claims we reload.
        if (!token.id) throw new Error('Cannot refresh session without an account')
        const [dbUser] = await db.select().from(users)
          .where(eq(users.id, token.id)).limit(1)
        if (!dbUser) throw new Error('Cannot refresh session for a missing account')

        const { artistId, artistSlug } = dbUser.role === 'artist'
          ? await getArtistInfo(dbUser.id)
          : { artistId: undefined, artistSlug: undefined }

        token.role = dbUser.role
        token.artistId = artistId
        token.artistSlug = artistSlug
        token.needsProfileComplete = dbUser.needsProfileComplete
        return token
      }

      if (user) {
        if (account?.provider !== 'credentials') {
          const [dbUser] = await db.select().from(users)
            .where(eq(users.email, (user.email || '').toLowerCase()))
            .limit(1)

          if (dbUser) {
            token.id = dbUser.id
            token.role = dbUser.role
            token.needsProfileComplete = dbUser.needsProfileComplete
            token.image = dbUser.avatarUrl || user.image

            if (dbUser.role === 'artist') {
              const { artistId, artistSlug } = await getArtistInfo(dbUser.id)
              token.artistId = artistId
              token.artistSlug = artistSlug
            }
          }
        } else {
          token.id = user.id
          token.role = (user as any).role
          token.artistId = (user as any).artistId
          token.artistSlug = (user as any).artistSlug
          token.needsProfileComplete = false
          token.image = user.image
        }
      }

      return token
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id
        ;(session.user as any).role = token.role
        ;(session.user as any).artistId = token.artistId
        ;(session.user as any).artistSlug = token.artistSlug
        ;(session.user as any).needsProfileComplete = token.needsProfileComplete
        if (token.image) session.user.image = token.image as string
      }
      return session
    },

    async redirect({ url, baseUrl }) {
      if (url.startsWith('/')) return `${baseUrl}${url}`
      if (url.startsWith(baseUrl)) return url
      return baseUrl
    },
  },
}
