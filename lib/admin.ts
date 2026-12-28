import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Returns the signed-in admin's email, or null.
 *
 * Admins are listed in ADMIN_EMAILS (comma separated) and must use Google.
 * Password sign-up doesn't verify email ownership, so an account that has a
 * password could have been created by anyone who knows an admin's address.
 */
export async function getAdminEmail(): Promise<string | null> {
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (admins.length === 0) return null;

  const session = await auth.api.getSession({ headers: await headers() });
  const email = session?.user.email.toLowerCase();
  if (!session || !email || !admins.includes(email)) return null;

  const accounts = await prisma.account.findMany({
    where: { userId: session.user.id },
    select: { providerId: true },
  });
  const googleOnly = accounts.length > 0 && accounts.every((a) => a.providerId === "google");
  return googleOnly ? email : null;
}
