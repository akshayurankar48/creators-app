import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { nextStepFor } from "@/lib/session";

// Better Auth cookies (prefix "creators"); production adds the "__Secure-" prefix.
const AUTH_COOKIES = ["session_token", "session_data", "dont_remember"].flatMap((n) => [
  `creators.${n}`,
  `__Secure-creators.${n}`,
]);

/** After any sign-in method: send the creator to their next onboarding step. */
export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (session) {
    return NextResponse.redirect(new URL(await nextStepFor(session.user.id), request.url));
  }
  // Expired, revoked or deleted session: clear the cookies so the auth screens don't bounce back
  // here. "__Secure-" cookies are only removed by a Set-Cookie that is itself Secure.
  // `?signed_out=1` lets the proxy skip its signed-in redirect for this one hop (loop guard).
  const res = NextResponse.redirect(new URL("/signin?signed_out=1", request.url));
  for (const name of AUTH_COOKIES) {
    res.cookies.set(name, "", {
      path: "/",
      maxAge: 0,
      httpOnly: true,
      sameSite: "lax",
      secure: name.startsWith("__Secure-") || request.nextUrl.protocol === "https:",
    });
  }
  return res;
}
