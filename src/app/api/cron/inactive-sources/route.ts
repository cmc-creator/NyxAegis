import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { prisma } from "@/lib/prisma";
import { sendNotificationDigestEmail, isNagEmailExcluded, type NagDigestInactiveSourceItem } from "@/lib/email";

export const maxDuration = 30;

const INACTIVE_DAYS = 30;

function safeCompare(a: string, b: string): boolean {
  try {
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ab.length !== bb.length) {
      timingSafeEqual(ab, ab);
      return false;
    }
    return timingSafeEqual(ab, bb);
  } catch {
    return false;
  }
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    return NextResponse.json({ error: "CRON_SECRET not configured" }, { status: 500 });
  }
  const authHeader = req.headers.get("authorization") ?? "";
  if (!safeCompare(authHeader, `Bearer ${cronSecret}`)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cutoff = new Date(Date.now() - INACTIVE_DAYS * 24 * 60 * 60 * 1000);

  // Active referral sources with an assigned rep where the most recent referral is older than 30 days (or none exist)
  const sources = await prisma.referralSource.findMany({
    where: {
      active: true,
      assignedRepId: { not: null },
    },
    select: {
      id: true,
      name: true,
      assignedRepId: true,
      assignedRep: {
        select: { id: true, user: { select: { id: true, email: true, name: true } } },
      },
      referrals: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { createdAt: true },
      },
    },
  });

  const inactiveSources = sources.filter((s) => {
    const lastReferral = s.referrals[0]?.createdAt ?? null;
    return !lastReferral || lastReferral < cutoff;
  });

  let notificationsCreated = 0;

  // Group cold sources per rep so each person gets ONE digest email per run
  const digestByUser = new Map<string, { email: string; name: string; items: NagDigestInactiveSourceItem[] }>();

  for (const source of inactiveSources) {
    const repUser = source.assignedRep?.user;
    if (!repUser) continue;

    const lastReferral = source.referrals[0]?.createdAt;
    const daysSince = lastReferral
      ? Math.floor((Date.now() - lastReferral.getTime()) / (1000 * 60 * 60 * 24))
      : INACTIVE_DAYS;

    // In-app notification
    await prisma.notification.create({
      data: {
        userId: repUser.id,
        title: "Referral Source Going Cold",
        body: `${source.name} hasn't sent a referral in ${daysSince}+ days. Time to reconnect.`,
        type: "WARNING",
        link: "/rep/territory",
      },
    });
    notificationsCreated++;

    if (repUser.email) {
      const entry: { email: string; name: string; items: NagDigestInactiveSourceItem[] } = digestByUser.get(repUser.id) ?? {
        email: repUser.email,
        name: repUser.name ?? "",
        items: [],
      };
      entry.items.push({ name: source.name, daysSince });
      digestByUser.set(repUser.id, entry);
    }
  }

  let digestEmailsSent = 0;
  let digestEmailsSkipped = 0;
  for (const entry of digestByUser.values()) {
    // Demo, seeded, and App Review accounts get no nag emails
    if (isNagEmailExcluded(entry.email)) {
      digestEmailsSkipped++;
      continue;
    }
    await sendNotificationDigestEmail({
      to: entry.email,
      name: entry.name,
      inactiveSources: entry.items,
    });
    digestEmailsSent++;
  }

  return NextResponse.json({
    ok: true,
    inactiveSources: inactiveSources.length,
    notificationsCreated,
    digestEmailsSent,
    digestEmailsSkipped,
  });
}
