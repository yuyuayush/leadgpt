import { NextResponse } from "next/server";

const ACCESS_COOKIE = "chronotask_token";
const REFRESH_COOKIE = "chronotask_refresh_token";
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/campaigns",
  "/inbox",
  "/mail",
  "/calendar",
  "/jobs",
  "/settings",
];

function isTokenExpired(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (!payload.exp) return false;
    return Date.now() >= payload.exp * 1000 - 5000;
  } catch {
    return true;
  }
}

export async function proxy(request) {
  const { pathname, searchParams } = request.nextUrl;

  // When frontend (e.g. Vercel) and backend are on different domains, HttpOnly
  // auth cookies belong to the backend domain and are invisible to this proxy.
  // Let DashboardShell enforce auth via /api/v1/auth/me (withCredentials).
  let isCrossOriginApi = false;
  try {
    isCrossOriginApi =
      new URL(API_BASE_URL).hostname !== request.nextUrl.hostname;
  } catch {
    isCrossOriginApi = false;
  }

  if (isCrossOriginApi) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  const hasValidAccess = Boolean(accessToken && !isTokenExpired(accessToken));
  const hasRefresh = Boolean(refreshToken && !isTokenExpired(refreshToken));
  const isAuthenticated = hasValidAccess || hasRefresh;

  // Redirect already-logged-in operator away from /login directly to /dashboard
  if (pathname === "/login") {
    if (isAuthenticated && searchParams.get("expired") !== "1") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  // Unauthenticated access to protected routes -> redirect to /login
  if (!hasValidAccess && !hasRefresh) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // If access token expired/missing but refresh token is valid, refresh cookies via backend
  if (!hasValidAccess && hasRefresh) {
    try {
      const refreshRes = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: "POST",
        headers: {
          cookie: `${REFRESH_COOKIE}=${refreshToken}`,
        },
      });

      if (!refreshRes.ok) {
        const redirectRes = NextResponse.redirect(
          new URL("/login?expired=1", request.url)
        );
        redirectRes.cookies.delete(ACCESS_COOKIE);
        redirectRes.cookies.delete(REFRESH_COOKIE);
        return redirectRes;
      }

      const nextRes = NextResponse.next();
      const setCookies =
        typeof refreshRes.headers.getSetCookie === "function"
          ? refreshRes.headers.getSetCookie()
          : [];

      for (const cookieHeader of setCookies) {
        nextRes.headers.append("set-cookie", cookieHeader);
      }
      return nextRes;
    } catch {
      // Allow client-side shell to handle backend unavailability gracefully
      return NextResponse.next();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/campaigns/:path*",
    "/inbox/:path*",
    "/mail/:path*",
    "/calendar/:path*",
    "/jobs/:path*",
    "/settings/:path*",
  ],
};
