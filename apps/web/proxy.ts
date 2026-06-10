import { withAuth } from 'next-auth/middleware'

export default withAuth({
  pages: {
    signIn: '/login',
  },
})

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/pnc/:path*',
    '/employee/:path*',
    '/manager/:path*',
    '/buddy/:path*',
    '/employees/:path*',
    '/tasks/:path*',
    '/reviews/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/journey/:path*',
    '/profile/:path*',
  ],
}
