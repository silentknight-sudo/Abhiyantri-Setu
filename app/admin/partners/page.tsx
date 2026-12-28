import type { Metadata } from "next";
import Link from "next/link";
import { getAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { STATUSES, partnerId } from "@/lib/partner";
import PartnerCard from "./PartnerCard";

export const metadata: Metadata = { title: "Partners | Abhiyantri Setu", robots: { index: false } };

export default async function PartnersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  if (!(await getAdminEmail())) {
    return (
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-gray-900">Admins only</h1>
        <p className="mt-2 text-gray-600">
          Sign in with Google using an email listed in ADMIN_EMAILS. Accounts that also have a password are not accepted.
        </p>
      </main>
    );
  }

  const { status } = await searchParams;
  const filter = STATUSES.find((s) => s === status);
  const [leads, groups] = await Promise.all([
    prisma.partnerLead.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: "desc" },
    }),
    prisma.partnerLead.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (s: string) => groups.find((g) => g.status === s)?._count ?? 0;
  const total = groups.reduce((sum, g) => sum + g._count, 0);

  const tabs = [
    { label: "All", href: "/admin/partners", count: total, on: !filter },
    ...STATUSES.map((s) => ({
      label: s[0] + s.slice(1).toLowerCase(),
      href: `/admin/partners?status=${s}`,
      count: count(s),
      on: filter === s,
    })),
  ];

  return (
    <main className="flex-1 bg-gray-50 px-4 py-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Partners</h1>
          <Link href="/join-as-partner" className="rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-gray-900">
            Add partner
          </Link>
        </div>
        <nav className="mb-5 flex flex-wrap gap-2" aria-label="Filter by status">
          {tabs.map((t) => (
            <Link key={t.label} href={t.href} aria-current={t.on ? "page" : undefined}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                t.on ? "border-gray-900 bg-gray-900 text-white" : "border-gray-300 bg-white text-gray-800"
              }`}>
              {t.label} {t.count}
            </Link>
          ))}
        </nav>
        {leads.length === 0 && <p className="py-10 text-center text-gray-600">No partners here yet.</p>}
        <div className="space-y-3">
          {leads.map((lead) => (
            <PartnerCard key={lead.id} lead={lead} displayId={partnerId(lead.serial)} />
          ))}
        </div>
      </div>
    </main>
  );
}
