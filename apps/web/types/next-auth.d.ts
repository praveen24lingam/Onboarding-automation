import { UserRole } from '@navgurukul/types'
import 'next-auth'

declare module 'next-auth' {
  interface Session {
    accessToken?: string
    user: {
      id: string
      email: string
      name: string
      role: UserRole
      image?: string | null
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: UserRole
    accessToken?: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    role: UserRole
    accessToken?: string
  }
}
