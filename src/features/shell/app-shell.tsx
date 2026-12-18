import type { ReactNode } from "react";
import { requireCreator } from "@/lib/session";
import { CallNotifications } from "@/features/calls/call-notifications";
import { getNextCall } from "@/features/calls/queries";
import { ToastProvider } from "@/features/calls/toast";
import { MobileNav, Sidebar, type ShellUser } from "./sidebar";

function initials(first: string, last: string) {
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase() || "C";
}

/** Signed-in dashboard frame shared by /bookings and /dashboard. */
export async function AppShell({ children }: { children: ReactNode }) {
  const { user, profile } = await requireCreator();
  const shellUser: ShellUser = {
    name: `${profile.firstName} ${profile.lastName}`.trim(),
    email: user.email.endsWith("@phone.creators.app") ? (user.phoneNumber ?? user.email) : user.email,
    username: profile.username,
    initials: initials(profile.firstName, profile.lastName),
  };
  const nextCall = await getNextCall(user.id);
  const serverNow = new Date().getTime();
  return (
    <ToastProvider>
      <div className="flex min-h-dvh flex-col bg-white lg:flex-row">
        <Sidebar user={shellUser} />
        <MobileNav user={shellUser} />
        <main id="main" className="min-w-0 flex-1">
          {children}
        </main>
      </div>
      {/* C51/C51b: call reminder + live notice on every signed-in page. */}
      <CallNotifications call={nextCall} serverNow={serverNow} />
    </ToastProvider>
  );
}
