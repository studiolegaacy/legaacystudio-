import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(req: NextRequest) {
  // Simple middleware without Supabase for now
  const response = NextResponse.next()

  // If user is signed in and the current path is /login, redirect to dashboard
  if (req.nextUrl.pathname === '/login') {
    // Check if user has admin session
    const adminSession = req.cookies.get('admin_session')?.value
    if (adminSession === 'true') {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url))
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
