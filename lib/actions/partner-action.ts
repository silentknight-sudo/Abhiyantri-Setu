"use server";

import { Prisma, type PartnerLeadStatus, type PartnerType } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { getAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import {
  AREAS, CHECKS, EXPERIENCE, PARTNER_TYPES, STATUSES, TRADES,
  missingChecks, normalisePhone, partnerId, type Checks,
} from "@/lib/partner";

export interface PartnerInput {
  partnerType: string;
  name: string;
  phone: string;
  trade: string;
  area: string;
  experience: string;
  teamSize: string;
  source: string;
  consent: boolean;
  website: string; // hidden field; only bots fill it
}

type RegisterResult = { id: string; phone: string; byTeam: boolean } | { error: string };

export async function registerPartner(input: PartnerInput): Promise<RegisterResult> {
  if (input.website) return { error: "Could not save. Please try again." };

  const name = String(input.name).trim();
  const phone = normalisePhone(String(input.phone));
  if (!PARTNER_TYPES.some((t) => t.value === input.partnerType)) return { error: "Choose worker, contractor or shop." };
  if (name.length < 2 || name.length > 80) return { error: "Enter the full name." };
  if (!phone) return { error: "Enter a valid 10-digit mobile number." };
  if (!TRADES.some((t) => t.value === input.trade)) return { error: "Choose the type of work." };
  if (!AREAS.includes(input.area)) return { error: "Choose an area." };
  if (!EXPERIENCE.includes(input.experience)) return { error: "Choose the experience." };
  if (input.consent !== true) return { error: "Consent is needed to register." };

  let teamSize: number | null = null;
  if (input.partnerType === "CONTRACTOR") {
    teamSize = Number(input.teamSize);
    if (!Number.isInteger(teamSize) || teamSize < 1 || teamSize > 5000) return { error: "Enter the number of workers in the team." };
  }

  try {
    const registeredBy = await getAdminEmail();
    const lead = await prisma.partnerLead.create({
      data: {
        partnerType: input.partnerType as PartnerType,
        name,
        phone,
        trade: input.trade,
        area: input.area,
        experience: input.experience,
        teamSize,
        source: String(input.source).trim().slice(0, 80) || null,
        consentAt: new Date(),
        registeredBy,
      },
    });
    return { id: partnerId(lead.serial), phone, byTeam: registeredBy !== null };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "This mobile number is already registered." };
    }
    console.error("[REGISTER PARTNER ERROR]", error);
    return { error: "Could not save. Check your internet and try again." };
  }
}

export async function updatePartner(
  id: string,
  input: { status: PartnerLeadStatus; checks: Checks; notes: string }
): Promise<{ error?: string }> {
  const admin = await getAdminEmail();
  if (!admin) return { error: "You are not signed in as an admin." };
  if (!STATUSES.includes(input.status)) return { error: "Unknown status." };

  const lead = await prisma.partnerLead.findUnique({ where: { id } });
  if (!lead) return { error: "Partner not found." };

  const checks = Object.fromEntries(CHECKS.map((c) => [c.key, input.checks[c.key] === true])) as Checks;
  const approved = input.status === "VERIFIED" || input.status === "ACTIVE";
  const missing = missingChecks(lead.trade, checks);
  if (approved && missing.length > 0) return { error: `Still needed: ${missing.join(", ")}` };

  await prisma.partnerLead.update({
    where: { id },
    data: {
      ...checks,
      status: input.status,
      notes: String(input.notes).trim().slice(0, 1000) || null,
      verifiedBy: approved ? lead.verifiedBy ?? admin : null,
      verifiedAt: approved ? lead.verifiedAt ?? new Date() : null,
    },
  });
  revalidatePath("/admin/partners");
  return {};
}
