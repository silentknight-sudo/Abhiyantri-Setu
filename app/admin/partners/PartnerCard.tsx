"use client";

import { useState, useTransition } from "react";
import type { PartnerLead } from "@prisma/client";
import { updatePartner } from "@/lib/actions/partner-action";
import { CHECKS, STATUSES, type Checks } from "@/lib/partner";

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export default function PartnerCard({ lead, displayId }: { lead: PartnerLead; displayId: string }) {
  const [status, setStatus] = useState(lead.status);
  const [notes, setNotes] = useState(lead.notes ?? "");
  const [checks, setChecks] = useState<Checks>({
    idChecked: lead.idChecked,
    referenceChecked: lead.referenceChecked,
    workChecked: lead.workChecked,
    safetyChecked: lead.safetyChecked,
    backgroundChecked: lead.backgroundChecked,
  });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      try {
        const result = await updatePartner(lead.id, { status, checks, notes });
        setMessage(result.error ?? "Saved");
      } catch {
        setMessage("Could not save. Check your internet and try again.");
      }
    });

  return (
    <article className="rounded-2xl border border-gray-200 bg-white p-4 text-gray-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="break-words font-bold">{lead.name}</h2>
          <p className="text-sm text-gray-600">
            {lead.trade} · {lead.area} · {lead.experience}
            {lead.teamSize ? ` · team of ${lead.teamSize}` : ""}
          </p>
          <p className="break-words text-sm text-gray-600">
            {displayId} · {lead.partnerType.toLowerCase()} · {formatDate(lead.createdAt)}
            {lead.source ? ` · via ${lead.source}` : ""}
          </p>
        </div>
        <span className="shrink-0 rounded-lg bg-gray-100 px-2 py-1 text-xs font-semibold">{lead.status}</span>
      </div>

      <div className="mt-3 flex gap-2 text-sm font-semibold">
        <a href={`tel:+91${lead.phone}`} className="rounded-lg border border-gray-300 px-3 py-2">Call {lead.phone}</a>
        <a href={`https://wa.me/91${lead.phone}`} target="_blank" rel="noopener noreferrer"
          className="rounded-lg border border-gray-300 px-3 py-2">WhatsApp</a>
      </div>

      <details className="mt-3">
        <summary className="cursor-pointer py-1 text-sm font-semibold">Verify</summary>
        <div className="mt-2 space-y-2">
          {CHECKS.filter((c) => c.key !== "safetyChecked" || lead.trade === "Electrician").map((c) => (
            <label key={c.key} className="flex items-center gap-3 py-1 text-sm">
              <input type="checkbox" className="h-5 w-5 accent-amber-600" checked={checks[c.key]}
                onChange={(e) => setChecks({ ...checks, [c.key]: e.target.checked })} />
              {c.label}
            </label>
          ))}
          <label className="block text-sm font-medium">
            Notes (do not write Aadhaar or bank numbers)
            <textarea className="mt-1 w-full rounded-lg border border-gray-300 p-2 text-base" rows={2} maxLength={1000}
              value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <div className="flex gap-2">
            <select aria-label="Status" className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-base"
              value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
              {STATUSES.map((s) => <option key={s} value={s}>{s[0] + s.slice(1).toLowerCase()}</option>)}
            </select>
            <button type="button" onClick={save} disabled={pending}
              className="rounded-lg bg-gray-900 px-5 py-2 font-semibold text-white disabled:opacity-60">
              {pending ? "Saving..." : "Save"}
            </button>
          </div>
          {message && <p role="status" className="text-sm font-medium">{message}</p>}
          {lead.verifiedAt && (
            <p className="text-xs text-gray-600">Verified {formatDate(lead.verifiedAt)} by {lead.verifiedBy}</p>
          )}
        </div>
      </details>
    </article>
  );
}
