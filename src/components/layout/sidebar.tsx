"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { signOut } from "next-auth/react";
import { NyxLogo } from "@/components/brand/NyxLogo";

const CYAN       = "var(--nyx-accent)";
const BORDER     = "var(--nyx-border)";
const TEXT_MUTED = "var(--nyx-text-muted)";
const TEXT       = "var(--nyx-text)";
const ACCENT_DIM = "var(--nyx-accent-dim)";
const ACCENT_MID = "var(--nyx-accent-mid)";
const ACCENT_STR = "var(--nyx-accent-str)";
const ACCENT_LBL = "var(--nyx-accent-label)";

// ─── Diamond bullet ───────────────────────────────────────────────────────────
// A tiny faceted gem SVG - crown, girdle, pavillon, table highlight, culet.
// `tint` shifts the colour channel so each group looks like a different cut.
function DiamondBullet({ active, tint = "accent" }: { active: boolean; tint?: string }) {
  const base    = active ? "var(--nyx-accent)"     : "var(--nyx-text-muted)";
  const fill    = active ? "var(--nyx-accent-mid)"  : "var(--nyx-accent-dim)";
  const table   = active ? "var(--nyx-accent-str)"  : "rgba(255,255,255,0.06)";
  const sparkle = active ? "var(--nyx-accent)"      : "rgba(255,255,255,0.25)";
  const glow    = active ? "var(--nyx-accent-glow)" : "transparent";
  // tint filter per group so diamonds look like different stones
  const hueMap: Record<string, string> = {
    accent:  "hue-rotate(0deg)",
    blue:    "hue-rotate(200deg)",
    green:   "hue-rotate(110deg)",
    purple:  "hue-rotate(260deg)",
    red:     "hue-rotate(330deg)",
    orange:  "hue-rotate(25deg)",
    cyan:    "hue-rotate(175deg)",
    pink:    "hue-rotate(300deg)",
  };
  return (
    <svg
      width="14" height="16" viewBox="0 0 14 16" fill="none"
      style={{
        flexShrink: 0,
        filter: `drop-shadow(0 0 ${active ? "4px" : "1px"} ${glow}) ${hueMap[tint] ?? ""}`,
        transition: "filter 0.25s",
      }}
    >
      {/* Pavillon (lower body) */}
      <polygon points="1,7 7,15.5 13,7"
        fill={fill} stroke={base} strokeWidth="0.7" strokeOpacity="0.7" />
      {/* Crown (upper body) */}
      <polygon points="1,7 3,2.5 7,1 11,2.5 13,7"
        fill={fill} stroke={base} strokeWidth="0.7" strokeOpacity="0.8" />
      {/* Girdle line */}
      <line x1="1" y1="7" x2="13" y2="7"
        stroke={base} strokeWidth="0.5" strokeOpacity="0.45" />
      {/* Table facet highlight */}
      <polygon points="4,4.5 7,2.2 10,4.5 8.5,6.8 5.5,6.8"
        fill={table} stroke={base} strokeWidth="0.35" strokeOpacity="0.5" />
      {/* Crown facet lines */}
      <line x1="3" y1="2.5"  x2="5.5" y2="6.8" stroke={base} strokeWidth="0.35" strokeOpacity="0.3" />
      <line x1="11" y1="2.5" x2="8.5" y2="6.8" stroke={base} strokeWidth="0.35" strokeOpacity="0.3" />
      {/* Pavillon facet lines */}
      <line x1="1"  y1="7" x2="7" y2="15.5" stroke={base} strokeWidth="0.35" strokeOpacity="0.25" />
      <line x1="13" y1="7" x2="7" y2="15.5" stroke={base} strokeWidth="0.35" strokeOpacity="0.25" />
      <line x1="5.5" y1="6.8" x2="7" y2="15.5" stroke={base} strokeWidth="0.3" strokeOpacity="0.2" />
      <line x1="8.5" y1="6.8" x2="7" y2="15.5" stroke={base} strokeWidth="0.3" strokeOpacity="0.2" />
      {/* Culet sparkle */}
      <circle cx="7" cy="4.2" r={active ? "1.1" : "0.7"}
        fill={sparkle} style={{ transition: "r 0.2s" }} />
      {/* Active: extra brilliance flare */}
      {active && (
        <>
          <line x1="7" y1="1.2" x2="7"   y2="0"   stroke={sparkle} strokeWidth="0.6" strokeOpacity="0.7" />
          <line x1="12" y1="3" x2="13.2" y2="2"   stroke={sparkle} strokeWidth="0.5" strokeOpacity="0.5" />
          <line x1="2"  y1="3" x2="0.8"  y2="2"   stroke={sparkle} strokeWidth="0.5" strokeOpacity="0.5" />
        </>
      )}
    </svg>
  );
}

// ─── Types ────────────────────────────────────────────────────────────────────
type NavItem = { href: string; label: string; tint?: string };
type NavGroup = { group: string; tint?: string; items: NavItem[] };

const ADMIN_NAV: NavGroup[] = [
  {
    group: "Command", tint: "accent",
    items: [
      { href: "/admin/dashboard",      label: "Dashboard" },
      { href: "/admin/notifications",  label: "Notifications" },
      { href: "/admin/calendar",       label: "Calendar" },
      { href: "/admin/tasks",          label: "Tasks" },
      { href: "/admin/messages",       label: "Messages" },
    ],
  },
  {
    group: "Pipeline", tint: "blue",
    items: [
      { href: "/admin/opportunities",  label: "Opportunities" },
      { href: "/admin/leads",          label: "Leads" },
    ],
  },
  {
    group: "Referral Tracking", tint: "cyan",
    items: [
      { href: "/admin/referral-sources", label: "Referral Sources" },
      { href: "/admin/referrals",        label: "Referrals Received" },
    ],
  },
  {
    group: "Clients", tint: "green",
    items: [
      { href: "/admin/hospitals",  label: "Accounts" },
      { href: "/admin/territory",  label: "Territory Map" },
    ],
  },
  {
    group: "BD Team", tint: "orange",
    items: [
      { href: "/admin/reps",           label: "BD Reps" },
      { href: "/admin/communications", label: "Communications" },
      { href: "/admin/compliance",     label: "Compliance" },
      { href: "/admin/reps/performance", label: "Rep Performance" },
      { href: "/admin/leaderboard",    label: "Leaderboard" },
      { href: "/admin/activities",     label: "Activities" },
    ],
  },
  {
    group: "Finance", tint: "purple",
    items: [
      { href: "/admin/invoices",   label: "Invoices" },
      { href: "/admin/contracts",  label: "Contracts" },
      { href: "/admin/billing",    label: "Billing" },
    ],
  },
  {
    group: "Intelligence", tint: "pink",
    items: [
      { href: "/admin/analytics",  label: "Analytics" },
      { href: "/admin/reports",    label: "Reports" },
      { href: "/admin/audit",      label: "Audit Log" },
    ],
  },
  {
    group: "Settings", tint: "red",
    items: [
      { href: "/admin/integrations", label: "Integrations" },
      { href: "/admin/settings",     label: "Settings" },
      { href: "/admin/users",        label: "Users" },
      { href: "/admin/import",       label: "Import" },
      { href: "/admin/resources",    label: "Resources" },
    ],
  },
];

const REP_NAV: NavGroup[] = [
  {
    group: "Overview", tint: "accent",
    items: [
      { href: "/rep/today",         label: "Today" },
      { href: "/rep/dashboard",     label: "Dashboard" },
      { href: "/rep/opportunities", label: "My Opportunities" },
      { href: "/rep/territory",     label: "My Territory" },
      { href: "/rep/tasks",         label: "My Tasks" },
      { href: "/rep/leaderboard",   label: "Leaderboard" },
    ],
  },
  {
    group: "Outreach", tint: "orange",
    items: [
      { href: "/rep/communications", label: "Communications" },
      { href: "/rep/contacts",       label: "Contacts" },
      { href: "/rep/referrals",      label: "Referrals" },
      { href: "/rep/activities",     label: "Activities" },
      { href: "/rep/messages",       label: "Messages" },
      { href: "/rep/notifications",  label: "Notifications" },
      { href: "/rep/intel",          label: "Competitor Intel" },
    ],
  },
  {
    group: "Files", tint: "blue",
    items: [
      { href: "/rep/documents", label: "Documents" },
      { href: "/rep/resources", label: "Resources" },
    ],
  },
  {
    group: "Finance", tint: "purple",
    items: [
      { href: "/rep/payments", label: "Payments" },
      { href: "/rep/settings", label: "Settings" },
    ],
  },
];

const ACCOUNT_NAV: NavGroup[] = [
  {
    group: "Overview", tint: "accent",
    items: [
      { href: "/account/dashboard",    label: "Dashboard" },
      { href: "/account/engagements",  label: "Engagements" },
      { href: "/account/documents",   label: "Documents" },
      { href: "/account/settings",    label: "Settings" },
    ],
  },
  {
    group: "Billing", tint: "purple",
    items: [
      { href: "/account/billing", label: "Billing" },
      { href: "/account/invoices", label: "Invoices" },
    ],
  },
];

function getNav(role: string) {
  if (role === "ADMIN") return ADMIN_NAV;
  if (role === "REP") return REP_NAV;
  return ACCOUNT_NAV;
}

function getInitials(name?: string | null) {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
}

interface SidebarProps {
  role: string;
  userName?: string | null;
  userEmail?: string | null;
}

export function Sidebar({ role, userName, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const nav = getNav(role);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Listen for the bottom-nav "More" button event
  useEffect(() => {
    const handler = () => setMobileOpen(true);
    window.addEventListener("aegis:open-sidebar", handler);
    return () => window.removeEventListener("aegis:open-sidebar", handler);
  }, []);

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Mobile hamburger button - hidden; MobileTopBar owns this on mobile */}
      <button
        className="nyx-hamburger-float"
        onClick={() => setMobileOpen(true)}
        style={{ display: "none", position: "fixed", top: 14, left: 14, zIndex: 400, background: "var(--nyx-card)", border: "1px solid var(--nyx-accent-dim)", borderRadius: 8, padding: "8px 10px", cursor: "pointer", flexDirection: "column", gap: 4 }}
        aria-label="Open menu"
      >
        <span style={{ display: "block", width: 18, height: 2, background: "var(--nyx-accent)", borderRadius: 2 }} />
        <span style={{ display: "block", width: 18, height: 2, background: "var(--nyx-accent)", borderRadius: 2 }} />
        <span style={{ display: "block", width: 18, height: 2, background: "var(--nyx-accent)", borderRadius: 2 }} />
      </button>

      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="nyx-mobile-overlay"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        id="nyx-sidebar"
        aria-label="Primary navigation"
        className={`nyx-sidebar${mobileOpen ? " is-open" : ""}`}
        style={{ width: 248, height: "100vh", borderRight: `1px solid ${BORDER}`, display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, alignSelf: "flex-start", overflowY: "auto" }}
      >
      {/* Logo */}
      <div style={{ padding: "20px 18px 16px", borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <NyxLogo size={40} />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: "0.95rem", color: TEXT, letterSpacing: "-0.01em", lineHeight: 1 }}>NyxAegis</div>
            <div style={{ fontSize: "0.62rem", color: TEXT_MUTED, letterSpacing: "0.08em", marginTop: 2 }}>{role === "ADMIN" ? "ADMIN" : role === "REP" ? "BD REP" : "ACCOUNT"}</div>
          </div>
          </div>
          {/* Close button - mobile only */}
          <button
            className="nyx-hamburger"
            onClick={() => setMobileOpen(false)}
            style={{ background: "transparent", border: "none", cursor: "pointer", padding: "10px 12px", minWidth: 44, minHeight: 44, color: TEXT_MUTED, fontSize: "1.2rem", lineHeight: 1, borderRadius: 6 }}
            aria-label="Close menu"
          >✕</button>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
        {nav.map((group) => (
          <div key={group.group} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: "0.62rem", fontWeight: 700, color: ACCENT_LBL, letterSpacing: "0.14em", textTransform: "uppercase", padding: "0 8px", marginBottom: 4 }}>{group.group}</div>
            {group.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="nyx-sidebar-link"
                  aria-current={active ? "page" : undefined}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "11px 8px",
                    minHeight: 44,
                    borderRadius: 7,
                    marginBottom: 1,
                    textDecoration: "none",
                    background: active ? ACCENT_DIM : "transparent",
                    color: active ? CYAN : TEXT,
                    fontSize: "0.82rem",
                    fontWeight: active ? 600 : 450,
                    transition: "all 0.15s",
                    borderLeft: active ? `2px solid ${CYAN}` : "2px solid transparent",
                  }}
                >
                  <DiamondBullet active={active} tint={group.tint} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User footer */}
      <div style={{ padding: "12px 10px", borderTop: `1px solid ${BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "8px", marginBottom: 6 }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", background: ACCENT_MID, border: `1px solid ${ACCENT_STR}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.7rem", fontWeight: 700, color: CYAN, flexShrink: 0 }}>
            {getInitials(userName)}
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ fontSize: "0.8rem", fontWeight: 600, color: TEXT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userName ?? "User"}</div>
            <div style={{ fontSize: "0.68rem", color: TEXT_MUTED, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userEmail}</div>
          </div>
        </div>
        <button
          onClick={() => window.dispatchEvent(new Event("aegis:open"))}
          style={{ width: "100%", background: ACCENT_DIM, border: `1px solid ${ACCENT_MID}`, borderRadius: 6, padding: "11px 7px", minHeight: 44, fontSize: "0.78rem", color: CYAN, cursor: "pointer", fontWeight: 700, marginBottom: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9.5 3 11 7.5 15.5 9 11 10.5 9.5 15 8 10.5 3.5 9 8 7.5z"/>
            <path d="M18 13l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>
          </svg>
          Ask Aegis AI
        </button>
        <a
          href="https://play.google.com/store/apps/details?id=com.nyxcollective.nyxaegis"
          target="_blank"
          rel="noopener noreferrer"
          onClick={(event) => { if (/iPhone|iPad|iPod/i.test(navigator.userAgent || "")) event.currentTarget.href = "https://apps.apple.com/us/app/nyxaegis-crm/id6838139463"; }}
          style={{ width: "100%", background: "rgba(255,255,255,0.04)", border: `1px solid ${BORDER}`, borderRadius: 6, padding: "11px 7px", minHeight: 44, fontSize: "0.78rem", color: TEXT, cursor: "pointer", fontWeight: 600, marginBottom: 6, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, textDecoration: "none", boxSizing: "border-box" }}
        >
          ⭐ Leave a Rating
        </a>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          style={{ width: "100%", background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.12)", borderRadius: 6, padding: "11px 7px", minHeight: 44, fontSize: "0.78rem", color: "#f87171", cursor: "pointer", fontWeight: 500 }}
        >
          Sign Out
        </button>
      </div>
    </aside>
    </>
  );
}
