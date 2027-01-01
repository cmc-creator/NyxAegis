import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { appBaseUrl, billingConfigured, getStripe, getWorkspaceOrg, isTierKey, priceIdForTier, TIERS } from "@/lib/billing";

// POST /api/billing/checkout - start a subscription checkout for a plan tier.
// NyxAegis runs as one workspace per deployment: while the workspace has no
// active subscription, any signed-in user may start checkout (they are the
// buyer, and self-serve signups are never ADMIN). Once a subscription exists,
// plan changes are admin only.
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!billingConfigured()) {
    return NextResponse.json({ error: "Billing is not configured yet." }, { status: 503 });
  }

  const { tier } = (await req.json().catch(() => ({}))) as { tier?: string };
  if (!tier || !isTierKey(tier)) {
    return NextResponse.json({ error: "Invalid plan tier" }, { status: 400 });
  }
  const priceId = priceIdForTier(tier);
  if (!priceId) {
    return NextResponse.json({ error: `No Stripe price configured for the ${TIERS[tier].name} plan.` }, { status: 503 });
  }

  const stripe = getStripe();
  const org = await getWorkspaceOrg();

  const alreadySubscribed =
    Boolean(org.stripeSubscriptionId) &&
    (org.subscriptionStatus === "active" || org.subscriptionStatus === "trialing");
  if (alreadySubscribed && session.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "This workspace already has a subscription. Plan changes are handled by your workspace admin." },
      { status: 403 }
    );
  }

  let customerId = org.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: session.user.email ?? undefined,
      name: org.name,
      metadata: { organizationId: org.id },
    });
    customerId = customer.id;
    await prisma.organization.update({ where: { id: org.id }, data: { stripeCustomerId: customerId } });
  }

  const base = appBaseUrl();
  const billingHome = session.user.role === "ACCOUNT" ? "/account/billing" : "/admin/billing";
  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    allow_promotion_codes: true,
    payment_method_collection: "if_required",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}${billingHome}?checkout=success`,
    cancel_url: `${base}${billingHome}?checkout=cancelled`,
    metadata: { organizationId: org.id, tier },
    subscription_data: { metadata: { organizationId: org.id, tier } },
  });

  return NextResponse.json({ url: checkout.url });
}
