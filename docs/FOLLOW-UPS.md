# Follow-ups

Things deliberately left in demo mode for the take-home, and how to make each one real.

## Google sign-in (circle back)
Currently the "Sign in with Google" button explains that it is turned off in the demo.

1. Google Cloud Console → APIs & Services → Credentials → **Create OAuth client ID** (Web application).
2. Authorized redirect URIs:
   - `http://localhost:3100/api/auth/callback/google`
   - `https://<production-domain>/api/auth/callback/google`
3. Add to env: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (local `.env.local`, Vercel project env).
4. In `src/lib/auth.ts` add:
   ```ts
   socialProviders: {
     google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET! },
   },
   ```
5. In `src/features/auth/sign-in-form.tsx`, replace the demo notice for Google with
   `authClient.signIn.social({ provider: "google", callbackURL: "/continue" })`.
6. Add an e2e test that mocks the OAuth redirect (or a manual QA step).

## Sign in with Apple
Needs a paid Apple Developer account (Services ID, key, team ID). Same Better Auth pattern
(`socialProviders.apple`), plus the Apple domain verification file.

## SMS for mobile sign-in
`sendOTP` in `src/lib/auth.ts` is a no-op and `verifyOTP` accepts the demo code `123456`.
Swap in an SMS provider (e.g. Twilio Verify / MSG91 for India): send in `sendOTP`, remove the custom
`verifyOTP` so Better Auth checks the stored code, and drop the demo hint on the OTP screen.

## Password reset email
`sendResetPassword` is a no-op; the "Check your inbox" screen shows a demo link read from the
`verification` table. Plug in an email provider (Resend / Postmark) and remove the demo link.

## Product gaps found in the Figma
- No "set a new password" screen: the build reuses the 3c layout for it.
- No pricing screen: designed for this build in the C5 visual language.
- Call lobby / video call is out of scope: Join buttons show a toast.
