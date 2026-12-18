/** Reason chips on the decline modal (C36), copy verbatim. */
export const DECLINE_REASONS = [
  "I’m not available then",
  "Not something I offer",
  "Fully booked this week",
  "Other",
] as const;

export type DeclineReason = (typeof DECLINE_REASONS)[number];
