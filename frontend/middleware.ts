import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

const publicRoutes = ["/", "/login", "/register", "/sub-account-login"]

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value
  const { pathname } = request.nextUrl

  const isPublic = publicRoutes.some((route) => pathname === route)
  const isProtected = pathname.startsWith("/dashboard")

  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isPublic && token && pathname !== "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
}
