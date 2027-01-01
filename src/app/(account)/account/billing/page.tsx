import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { billingConfigured, effectivePlan, getWorkspaceOrg, TIERS, type TierKey } from "@/lib/billing";
import { ManageBillingButton, SubscribeButton } from "@/components/billing/BillingActions";

export const dynamic = "force-dynamic";

// Billing for self-serve account holders. The admin billing page lives behind
// the ADMIN-only route group, which account signups can never reach, so this
// page gives a signed-in account the same plan view and a working path to
// Stripe checkout while the workspace has no subscription.
export default async function AccountBillingPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const org = await getWorkspaceOrg();
  const configured = billingConfigured();
  const plan = effectivePlan(org, session.user.email);
  const currentTier: TierKey = plan.tier;
  const subscribed = plan.subscribed;
  const ownerComped = plan.ownerComped;
  const isAdmin = session.user.role === "ADMIN";

  const card = { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(216,232,244,0.08)", borderRadius: 14, padding: "24px 28px", marginBottom: 20 } as const;

  return (
    <div style={{ maxWidth: 880, margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.6rem", fontWeight: 800, marginBottom: 4 }}>Billing &amp; Subscription</h1>
      <p className="nyx-store-hide" style={{ color: "rgba(216,232,244,0.5)", marginBottom: 28, fontSize: "0.9rem" }}>
        Plans renew monthly through Stripe. Pick a plan below to start checkout securely through Stripe.
      </p>
      <p className="nyx-store-note" style={{ color: "rgba(216,232,244,0.5)", marginBottom: 28, fontSize: "0.9rem" }}>
        Plan changes and billing are handled on the web at nyxaegis.com.
      </p>

      {params.checkout === "success" && (
        <div style={{ ...card, borderColor: "rgba(52,211,153,0.4)" }}>
          <strong>Subscription received.</strong> Your plan updates within a few seconds once Stripe confirms payment.
        </div>
      )}
      {params.checkout === "cancelled" && (
        <div style={card}>Checkout was cancelled. Your plan did not change.</div>
      )}
      {!configured && (
        <div className="nyx-store-hide" style={card}>
          <strong>Billing setup is almost done.</strong> Plan buttons turn on as soon as the Stripe connection is finished by the Nyx Collective team.
        </div>
      )}
      {!subscribed && !ownerComped && (
        <div style={card}>
          Your workspace is not subscribed yet. Pick a plan below to start checkout.
        </div>
      )}

      <div style={card}>
        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--nyx-accent)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>
          Current plan
        </div>
        <h2 style={{ margin: "0 0 8px", fontSize: "1.2rem", fontWeight: 800 }}>
          {TIERS[currentTier].name} · ${TIERS[currentTier].monthly}/mo
        </h2>
        <p style={{ margin: "0 0 6px", color: "rgba(216,232,244,0.55)", lineHeight: 1.6 }}>
          Status: {ownerComped ? "Owner comp - Enterprise included, no subscription required" : subscribed ? `Subscribed (${org.subscriptionStatus})` : "Not subscribed yet"}
        </p>
        {subscribed && !ownerComped && isAdmin && <ManageBillingButton />}
        {subscribed && !ownerComped && !isAdmin && (
          <p style={{ margin: "6px 0 0", color: "rgba(216,232,244,0.55)", lineHeight: 1.6 }}>
            To change or cancel your plan, contact info@nyxcollectivellc.com.
          </p>
        )}
      </div>

      <div className="nyx-store-hide" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 16 }}>
        {(Object.keys(TIERS) as TierKey[]).map((key) => {
          const tier = TIERS[key];
          const isCurrent = subscribed && key === currentTier;
          return (
            <div key={key} style={{ ...card, marginBottom: 0, borderColor: isCurrent ? "rgba(201,168,76,0.55)" : "rgba(216,232,244,0.08)" }}>
              <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--nyx-accent)", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>
                {tier.name}{isCurrent ? " · current" : ""}
              </div>
              <div style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 6 }}>${tier.monthly}<span style={{ fontSize: "0.85rem", color: "rgba(216,232,244,0.5)" }}>/mo</span></div>
              <p style={{ color: "rgba(216,232,244,0.55)", lineHeight: 1.6, minHeight: 66 }}>
                {tier.blurb}<br />{tier.seats ? `Up to ${tier.seats} reps.` : "Unlimited reps."}
              </p>
              {!ownerComped && !subscribed && <SubscribeButton tier={key} label={`Subscribe to ${tier.name}`} configured={configured} />}
              {!ownerComped && isCurrent && subscribed && isAdmin && <ManageBillingButton />}
            </div>
          );
        })}
      </div>

      <p style={{ marginTop: 16, fontSize: "0.75rem", color: "rgba(216,232,244,0.35)" }}>
        Workspace: {org.name}. Questions: info@nyxcollectivellc.com
      </p>
    </div>
  );
}
