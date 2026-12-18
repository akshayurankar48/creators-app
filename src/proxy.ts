import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Optimistic cookie check only (no DB call here); pages verify the session server-side.
const PROTECTED = ["/bookings", "/dashboard", "/onboarding"];
const AUTH_ONLY = ["/signin", "/signup"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(getSessionCookie(request, { cookiePrefix: "creators" }));

  if (!hasSession && PROTECTED.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/signin", request.url));
  }
  // Signed-in users skip the auth screens (password reset links still work). `signed_out` is set by
  // /continue after it clears a dead session cookie, so a stale cookie can never cause a redirect loop.
  const justSignedOut = request.nextUrl.searchParams.has("signed_out");
  if (
    hasSession &&
    !justSignedOut &&
    AUTH_ONLY.some((p) => pathname.startsWith(p)) &&
    !pathname.startsWith("/signin/new-password")
  ) {
    return NextResponse.redirect(new URL("/continue", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/bookings/:path*", "/dashboard/:path*", "/onboarding/:path*", "/signin/:path*", "/signin", "/signup/:path*"],
};
