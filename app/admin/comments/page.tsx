import type { Metadata } from "next";
import { headers } from "next/headers";
import { AdminLogin } from "@/components/program-comments/admin-login";
import { ModerationClient } from "@/components/program-comments/moderation-client";
import { readAdminSessionCookie, verifyAdminSessionToken } from "@/lib/comments/admin-auth";
import { getCommentsEnv } from "@/lib/comments/env";
import { getProgramCodes } from "@/lib/comments/programs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Quản trị bình luận | La Bàn 2027",
  robots: { index: false, follow: false },
};

async function hasAuthenticatedSession(): Promise<boolean> {
  try {
    const token = readAdminSessionCookie((await headers()).get("cookie"));
    return Boolean(token && verifyAdminSessionToken(token, getCommentsEnv().adminSessionSecret));
  } catch {
    // A missing runtime configuration or malformed cookie must not expose details on this route.
    return false;
  }
}

export default async function AdminCommentsPage() {
  const authenticated = await hasAuthenticatedSession();
  const programCodes = getProgramCodes();

  return (
    <main className="comments-admin">
      <header>
        <p className="eyebrow">La Bàn 2027 · quản trị</p>
        <h1>Bình luận chương trình</h1>
      </header>
      {authenticated ? <ModerationClient programCodes={programCodes} /> : <AdminLogin />}
    </main>
  );
}
