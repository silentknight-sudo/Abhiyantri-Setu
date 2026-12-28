import type { Metadata } from "next";
import PartnerForm from "./PartnerForm";

export const metadata: Metadata = {
  title: "Join as a Partner | Abhiyantri Setu",
  description: "Free registration for workers, contractors and shops in Greater Noida.",
};

export default async function JoinAsPartnerPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  const { ref } = await searchParams;
  const source = typeof ref === "string" ? ref.slice(0, 80) : "";

  return (
    <main className="flex-1 bg-gray-50 px-4 py-6">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-bold text-gray-900">Join as a partner</h1>
        <p className="mt-1 mb-6 text-gray-600">Free registration · मुफ़्त रजिस्ट्रेशन</p>
        <PartnerForm source={source} />
      </div>
    </main>
  );
}
