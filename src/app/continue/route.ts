import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { nextStepFor } from "@/lib/session";

/** After any sign-in method: send the creator to their next onboarding step. */
export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (session) {
    return NextResponse.redirect(new URL(await nextStepFor(session.user.id), request.url));
  }
  // Expired/stale cookie: clear it so the auth screens don't bounce back here.
  const res = NextResponse.redirect(new URL("/signin", request.url));
  for (const name of ["creators.session_token", "__Secure-creators.session_token"]) {
    res.cookies.delete(name);
  }
  return res;
}
