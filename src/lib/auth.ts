import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { phoneNumber } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { DEMO_OTP, DEMO_USER_ID } from "@/lib/demo";
import { seedCreatorBookings } from "@/db/sample-data";

// Local: BETTER_AUTH_URL. Vercel: the production domain (and the preview deployment's own URL).
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
const vercelPreview = process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`;
const baseURL =
  process.env.BETTER_AUTH_URL ?? (process.env.VERCEL_ENV === "preview" ? vercelPreview : vercelProd) ?? undefined;

export const auth = betterAuth({
  baseURL,
  trustedOrigins: [vercelProd, vercelPreview].filter((o): o is string => Boolean(o)),
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
    // No email provider in this demo: the token Better Auth stores is surfaced on the
    // "Check your inbox" screen instead (features/auth/reset-links.ts, README → Demo mode).
    sendResetPassword: async () => {},
  },
  plugins: [
    phoneNumber({
      otpLength: 6,
      expiresIn: 300,
      allowedAttempts: 5,
      // Demo mode: no SMS provider. Every number receives the fixed demo code.
      sendOTP: async () => {},
      verifyOTP: async ({ code }) => code === DEMO_OTP,
      signUpOnVerification: {
        getTempEmail: (phone) => `${phone.replace(/\D/g, "")}@phone.creators.app`,
        getTempName: (phone) => phone,
      },
    }),
    nextCookies(),
  ],
  // On in production; e2e runs set DISABLE_RATE_LIMIT=1 (many sign-ins from one IP).
  rateLimit: { enabled: process.env.DISABLE_RATE_LIMIT !== "1", window: 60, max: 30 },
  advanced: { cookiePrefix: "creators" },
  databaseHooks: {
    session: {
      create: {
        // Shared demo account: every fresh sign-in restores the sample bookings relative to "now",
        // so the next call is always "in 2h 15m" like the design (README → Demo mode).
        after: async (session) => {
          if (session.userId === DEMO_USER_ID) await seedCreatorBookings(db, DEMO_USER_ID);
        },
      },
    },
  },
});

export type Session = typeof auth.$Infer.Session;
