"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { registerPartner, type PartnerInput } from "@/lib/actions/partner-action";
import { AREAS, EXPERIENCE, PARTNER_TYPES, TRADES } from "@/lib/partner";

const BUSINESS_WHATSAPP = "919289553069";

const inputClass =
  "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base text-gray-900 placeholder-gray-400 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200";

function Label({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-gray-800">{children}</label>;
}

function Choices({ legend, name, options, value, onChange, columns = "grid-cols-2" }: {
  legend: string;
  name: string;
  options: { value: string; label: string; hindi?: string }[];
  value: string;
  onChange: (value: string) => void;
  columns?: string;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-gray-800">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center text-sm font-medium text-gray-900 focus-within:ring-2 focus-within:ring-amber-400 ${
              value === o.value ? "border-amber-500 bg-amber-100" : "border-gray-300 bg-white"
            }`}
          >
            <input type="radio" name={name} value={o.value} checked={value === o.value}
              onChange={() => onChange(o.value)} required className="sr-only" />
            {o.label}
            {o.hindi && <span className="text-xs font-normal text-gray-600">{o.hindi}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function PartnerForm({ source }: { source: string }) {
  const empty: PartnerInput = {
    partnerType: "WORKER", name: "", phone: "", trade: "", area: "", experience: "",
    teamSize: "", source, consent: false, website: "",
  };
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ id: string; phone: string; byTeam: boolean; name: string } | null>(null);

  const set = <K extends keyof PartnerInput>(key: K, value: PartnerInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const result = await registerPartner(form);
      if ("error" in result) setError(result.error);
      else {
        setSaved({ ...result, name: form.name.trim() });
        // Keep the source so the next person at the same shop is quicker to add.
        setForm({ ...empty, source: form.source });
        window.scrollTo(0, 0);
      }
    } catch {
      setError("No internet. Your answers are still here, please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (saved) {
    // Our team messages the partner; someone registering alone messages us.
    const message = saved.byTeam
      ? `Namaste ${saved.name}, Abhiyantri Setu mein aapka registration ho gaya hai.\n` +
        `ID: ${saved.id}\n\n` +
        `Verification ke liye apni photo aur apne kaam ki 3 photos yahan bhejein.\n\n` +
        `Registration free hai. Registration se kaam ki guarantee nahi hoti.`
      : `Namaste, maine Abhiyantri Setu par registration kiya hai.\nNaam: ${saved.name}\nID: ${saved.id}\n\nMeri photo aur kaam ki photos:`;
    const whatsappTo = saved.byTeam ? `91${saved.phone}` : BUSINESS_WHATSAPP;
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center" role="status">
        <h2 className="text-xl font-bold text-gray-900">Registered · रजिस्ट्रेशन हो गया</h2>
        <p className="mt-3 text-3xl font-bold tracking-wide text-gray-900">{saved.id}</p>
        <p className="mt-2 text-gray-600">{saved.name} · {saved.phone}</p>
        <p className="mt-3 text-sm text-gray-600">
          Our team will contact you for verification. हमारी टीम आपसे संपर्क करेगी।
        </p>
        <a href={`https://wa.me/${whatsappTo}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"
          className="mt-6 block rounded-xl bg-green-700 py-3 font-semibold text-white">
          {saved.byTeam ? "Send welcome on WhatsApp" : "Send your work photos on WhatsApp"}
        </a>
        <button type="button" onClick={() => setSaved(null)}
          className="mt-3 w-full rounded-xl border border-gray-300 py-3 font-semibold text-gray-900">
          Add another person
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Choices legend="I am a · मैं हूँ" name="partnerType" options={PARTNER_TYPES} columns="grid-cols-3"
        value={form.partnerType} onChange={(v) => set("partnerType", v)} />

      <div>
        <Label htmlFor="name">Full name · पूरा नाम</Label>
        <input id="name" className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)}
          required minLength={2} maxLength={80} autoComplete="off" />
      </div>

      <div>
        <Label htmlFor="phone">WhatsApp mobile number · मोबाइल नंबर</Label>
        <input id="phone" type="tel" inputMode="numeric" className={inputClass} value={form.phone}
          onChange={(e) => set("phone", e.target.value)} required placeholder="98XXXXXXXX" autoComplete="off" />
      </div>

      <Choices legend="Type of work · काम" name="trade" value={form.trade} onChange={(v) => set("trade", v)}
        options={TRADES.map((t) => ({ value: t.value, label: t.value, hindi: t.hindi }))} />

      <Choices legend="Main area · इलाका" name="area" value={form.area} onChange={(v) => set("area", v)}
        options={AREAS.map((a) => ({ value: a, label: a }))} />

      <Choices legend="Experience · अनुभव" name="experience" value={form.experience} onChange={(v) => set("experience", v)}
        options={EXPERIENCE.map((x) => ({ value: x, label: x }))} />

      {form.partnerType === "CONTRACTOR" && (
        <div>
          <Label htmlFor="teamSize">Workers in team · टीम में कितने लोग</Label>
          <input id="teamSize" type="number" inputMode="numeric" min={1} max={5000} className={inputClass}
            value={form.teamSize} onChange={(e) => set("teamSize", e.target.value)} required />
        </div>
      )}

      <div>
        <Label htmlFor="source">Who told you about us? · किसने बताया? (optional)</Label>
        <input id="source" className={inputClass} value={form.source} onChange={(e) => set("source", e.target.value)}
          maxLength={80} placeholder="Shop, contractor or friend" autoComplete="off" />
      </div>

      <div className="hidden" aria-hidden="true">
        <input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <label className="flex gap-3 text-sm text-gray-700">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-amber-600" checked={form.consent}
          onChange={(e) => set("consent", e.target.checked)} required />
        <span>
          I agree that Abhiyantri Setu may save these details, contact me by call or WhatsApp, and verify my ID and work.
          Registration does not guarantee work.
          <span className="mt-1 block">
            मैं सहमत हूँ कि मेरी जानकारी सेव की जाए, मुझसे कॉल या WhatsApp पर संपर्क किया जाए और मेरी ID व काम की जाँच की जाए।
            रजिस्ट्रेशन से काम की गारंटी नहीं है।
          </span>
        </span>
      </label>

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

      <button type="submit" disabled={saving}
        className="w-full rounded-xl bg-amber-500 py-4 text-base font-bold text-gray-900 disabled:opacity-60">
        {saving ? "Saving..." : "Register · रजिस्टर करें"}
      </button>
    </form>
  );
}
