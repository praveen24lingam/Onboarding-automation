import { NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import CredentialsProvider from 'next-auth/providers/credentials'
import { UserRole } from '@navgurukul/types'
import { api } from './api'

interface AuthUserResponse {
  id: string
  email: string
  name: string
  role: UserRole
  accessToken: string
}

const googleClientId = process.env.GOOGLE_CLIENT_ID
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

async function fetchAuthUser(
  endpoint: string,
  body: Record<string, string>,
): Promise<AuthUserResponse | null> {
  try {
    const { data } = await api.post(endpoint, body)
    if (data?.success && data?.data) {
      return data.data as AuthUserResponse
    }
    return null
  } catch {
    return null
  }
}

export const authOptions: NextAuthOptions = {
  providers: [
    ...(googleClientId && googleClientSecret
      ? [
          GoogleProvider({
            clientId: googleClientId,
            clientSecret: googleClientSecret,
          }),
        ]
      : []),
    CredentialsProvider({
      id: 'magic-link',
      name: 'Magic Link',
      credentials: {
        token: { label: 'Token', type: 'text' },
      },
      async authorize(credentials) {
        if (!credentials?.token) return null
        const user = await fetchAuthUser('/api/v1/auth/magic-link/verify', {
          token: credentials.token,
        })
        if (!user) return null
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          accessToken: user.accessToken,
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider === 'google' && profile?.email) {
        const user = await fetchAuthUser('/api/v1/auth/google', {
          email: profile.email,
          name: (profile as { name?: string }).name || profile.email,
          googleId: account.providerAccountId,
        })
        return !!user
      }
      return true
    },
    async jwt({ token, user, account, profile }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.accessToken = user.accessToken
      }

      if (account?.provider === 'google' && profile?.email) {
        const authUser = await fetchAuthUser('/api/v1/auth/google', {
          email: profile.email,
          name: (profile as { name?: string }).name || profile.email,
          googleId: account.providerAccountId,
        })
        if (authUser) {
          token.id = authUser.id
          token.role = authUser.role
          token.accessToken = authUser.accessToken
        }
      }

      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
      }
      session.accessToken = token.accessToken
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  session: {
    strategy: 'jwt',
    maxAge: 15 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
}
