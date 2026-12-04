/**
 * Asiyst Plans — Canonical v1.0 Plan Catalogue & 18-Section Comparison Contract
 *
 * Strictly aligned with Asiyst-WEB `src/lib/billing/plan-catalog-v1.ts`
 * (GET /api/v1/entitlements/contract, contractVersion: "1.0.0").
 */

export const PLAN_CONTRACT_VERSION = "1.0.0" as const;

export type V1PlanSlug = "free" | "pulse" | "vector" | "quantum";

export interface V1PlanCard {
  slug: V1PlanSlug;
  checkoutSlug: "zero" | "pulse" | "vector" | "quantum";
  name: string;
  priceUsd: number;
  intervalLabel: string;
  tagline: string;
  badge?: string;
  highlight?: boolean;
  ctaLabel: string;
  highlights: string[];
}

export const V1_PLAN_CARDS: V1PlanCard[] = [
  {
    slug: "free",
    checkoutSlug: "zero",
    name: "Free",
    priceUsd: 0,
    intervalLabel: "Free forever",
    tagline: "Core website assistant, free first-party integrations & 30-day BI foundation.",
    ctaLabel: "Start Free",
    highlights: [
      "1 organisation · 1 project · 1 seat (Owner)",
      "Shopify, WordPress & SDK/CLI free",
      "25 manual entries · 3 docs · 1 sitemap (50 pages)",
      "Economy AI tier (single default model via USD wallet)",
      "30-day BI retention · 7-day activity logs",
    ],
  },
  {
    slug: "pulse",
    checkoutSlug: "pulse",
    name: "Pulse",
    priceUsd: 24,
    intervalLabel: "per month",
    tagline: "Growing sites with 3 projects, team collaboration, Standard AI routing & 6-month BI.",
    ctaLabel: "Upgrade to Pulse",
    highlights: [
      "1 organisation · 3 projects · 3 seats (Owner, Admin, Member)",
      "Shopify, WordPress & SDK/CLI free",
      "200 manual entries · 25 docs · 3 sitemaps (500 pages)",
      "Economy + Standard automatic intent/complexity routing",
      "6-month BI retention · 30-day logs · CSV exports",
    ],
  },
  {
    slug: "vector",
    checkoutSlug: "vector",
    name: "Vector",
    priceUsd: 54,
    intervalLabel: "per month",
    tagline: "Scaling teams with Top tier custom routing, 3 external providers, funnels & white-label.",
    badge: "Most Popular",
    highlight: true,
    ctaLabel: "Upgrade to Vector",
    highlights: [
      "3 organisations · 10 projects · 10 seats (+ Viewer & Analyst)",
      "3 external analytics/SEO/ad provider connections",
      "1,000 entries · 150 docs · 10 sitemaps (5,000 pages)",
      "Economy, Standard & Top custom routing rules",
      "12-month BI retention · 90-day logs · CSV/XLSX/PDF & white-label",
    ],
  },
  {
    slug: "quantum",
    checkoutSlug: "quantum",
    name: "Quantum",
    priceUsd: 154,
    intervalLabel: "per month",
    tagline: "Enterprise scale with 50 projects, unlimited providers, server uptime probes & full audit trail.",
    badge: "Full Scale",
    ctaLabel: "Upgrade to Quantum",
    highlights: [
      "10 organisations · 50 projects · 25 seats + custom roles",
      "Unlimited external providers & unlimited sitemaps (50,000 pages)",
      "5,000 manual entries · 1,000 documents per project",
      "Per-avatar routing, provider failover & spend caps",
      "24-month BI retention · 365-day full audit trail · full white-label",
    ],
  },
];

export interface ComparisonRow {
  label: string;
  free: string;
  pulse: string;
  vector: string;
  quantum: string;
}

export interface ComparisonSection {
  id: string;
  title: string;
  defaultOpen?: boolean;
  rows: ComparisonRow[];
}

/**
 * All 18 required comparison sections from Asiyst Plans, Features and BI Distribution v1.0.
 */
export const V1_COMPARISON_SECTIONS: ComparisonSection[] = [
  {
    id: "capacity",
    title: "1. Projects, Organisations and Team Seats",
    defaultOpen: true,
    rows: [
      { label: "Projects (fixed limit)", free: "1", pulse: "3", vector: "10", quantum: "50" },
      { label: "Organisations (fixed limit)", free: "1", pulse: "1", vector: "3", quantum: "10" },
      { label: "Team seats, including owner (fixed limit)", free: "1", pulse: "3", vector: "10", quantum: "25" },
      { label: "Team roles", free: "Owner", pulse: "Owner, Admin, Member", vector: "+ Viewer, Analyst", quantum: "+ Custom roles & per-category BI" },
    ],
  },
  {
    id: "integrations",
    title: "2. First-Party Integrations",
    defaultOpen: true,
    rows: [
      { label: "Shopify integration", free: "Included Free", pulse: "Included Free", vector: "Included Free", quantum: "Included Free" },
      { label: "WordPress plugin", free: "Included Free", pulse: "Included Free", vector: "Included Free", quantum: "Included Free" },
      { label: "SDK & CLI", free: "Included Free", pulse: "Included Free", vector: "Included Free", quantum: "Included Free" },
    ],
  },
  {
    id: "branding",
    title: "3. Asiyst Badge and White-Label",
    rows: [
      { label: "Asiyst badge", free: "Visible", pulse: "Visible", vector: "Removable (White-label)", quantum: "Full white-label" },
      { label: "Custom branding controls", free: "Basic", pulse: "Standard", vector: "White-label", quantum: "Full white-label" },
    ],
  },
  {
    id: "logs",
    title: "4. Logs and Activity",
    rows: [
      { label: "Activity & error logs", free: "Basic", pulse: "Search & filters", vector: "+ CSV export & email alerts", quantum: "+ Full audit trail" },
      { label: "Logs & activity retention", free: "7 days", pulse: "30 days", vector: "90 days", quantum: "365 days" },
    ],
  },
  {
    id: "routing",
    title: "5. AI Model Routing & USD Wallet",
    defaultOpen: true,
    rows: [
      { label: "Available model tiers", free: "Economy", pulse: "Economy, Standard", vector: "Economy, Standard, Top", quantum: "Economy, Standard, Top" },
      { label: "Routing mode", free: "Single default model", pulse: "Automatic intent/complexity", vector: "Custom rules (intent/page/visitor)", quantum: "Per-avatar routing & provider failover" },
      { label: "AI credit allowances", free: "None (USD wallet)", pulse: "None (USD wallet)", vector: "None (USD wallet)", quantum: "None (USD wallet)" },
      { label: "BI AI insight billing", free: "Not wallet-billed", pulse: "Not wallet-billed", vector: "Not wallet-billed", quantum: "Not wallet-billed" },
      { label: "Cost visibility & controls", free: "Total wallet spend", pulse: "Total wallet spend", vector: "+ Cost per conversation", quantum: "+ Spend caps, alerts & savings tips" },
    ],
  },
  {
    id: "knowledge",
    title: "6. Knowledge Base & Crawling",
    defaultOpen: true,
    rows: [
      { label: "Manual knowledge entries / project", free: "25", pulse: "200", vector: "1,000", quantum: "5,000" },
      { label: "Documents / project", free: "3", pulse: "25", vector: "150", quantum: "1,000" },
      { label: "Sitemaps / project", free: "1", pulse: "3", vector: "10", quantum: "Unlimited" },
      { label: "Crawled pages / sitemap", free: "50", pulse: "500", vector: "5,000", quantum: "50,000" },
    ],
  },
  {
    id: "bi_shared",
    title: "7. Business Intelligence Shared Capabilities",
    rows: [
      { label: "Data source, last update & confidence labels", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Date range & filters", free: "Up to 30 days", pulse: "Up to 6 months + filters", vector: "Up to 12 months + advanced filters", quantum: "Up to 24 months + saved segments" },
      { label: "AI insights (platform-funded, not wallet-billed)", free: "Summary", pulse: "Category insights", vector: "Evidence-backed insights", quantum: "Full cross-category insights" },
    ],
  },
  {
    id: "bi_visitor",
    title: "8. Visitor Intelligence",
    rows: [
      { label: "Overview, traffic sources, devices, country & top pages", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Growth, referrers, browser/OS, landing & exit pages", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "City, screen size, links, downloads, forms & CTA clicks", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Saved segments & segment comparisons", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "bi_assistant",
    title: "9. AI Assistant Intelligence",
    rows: [
      { label: "Loads, openings, conversations, unanswered Qs & avatar loads", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Open/resolution rates, knowledge coverage, intents & token estimates", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Knowledge gaps, avatar actions, tour funnels & cost/conversation", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Device performance, assistant-associated conversions & routing tips", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "bi_journey",
    title: "10. Customer Journey Intelligence",
    rows: [
      { label: "Entry, exit & page navigation paths", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Custom conversion funnels & assistant-assisted journeys", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Up to 3 funnels", quantum: "Unlimited funnels" },
      { label: "Device/source comparisons & advanced navigation graph", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "bi_commerce",
    title: "11. Commerce Intelligence",
    rows: [
      { label: "Product views, clicks, cart events, checkout starts & top 5", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Verified orders, verified revenue, AOV & basic cart analysis", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Advanced product, category, checkout & refund metrics", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Category refund breakdowns & genuine inventory intelligence", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included (requires inventory source)" },
    ],
  },
  {
    id: "bi_revenue",
    title: "12. Revenue and Conversion Intelligence",
    rows: [
      { label: "Verified revenue, orders & conversion basics", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Refunds, AOV, revenue per visitor/session & breakdowns", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Checkout analysis, attribution & repeat customer basics", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Multi-touch attribution & cross-source reconciliation", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "bi_marketing",
    title: "13. Marketing Intelligence",
    rows: [
      { label: "First-party channel split", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Campaign & UTM traffic tracking", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Conversions, attribution & 1 connected ad provider", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "All ad providers, CAC, ROAS & multi-touch attribution", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "bi_seo",
    title: "14. SEO Intelligence",
    rows: [
      { label: "First-party organic visitors & sessions", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Organic landing pages, engagement & device split", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Search Console sync (requires GSC) & sitemap technical SEO", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Advanced keyword & technical SEO analysis", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "bi_health",
    title: "15. Website Health Intelligence",
    rows: [
      { label: "SDK & avatar initialization metrics", free: "Included", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Assistant availability, latency, API & JS errors", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "Heartbeats, avatar rendering failures, Core Web Vitals & incidents", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Independent server-side uptime probes & monitoring providers", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "reports",
    title: "16. Reports and Exports",
    rows: [
      { label: "CSV export", free: "Locked (Pulse)", pulse: "Included", vector: "Included", quantum: "Included" },
      { label: "XLSX & PDF reports", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Scheduled reports", free: "Locked (Vector)", pulse: "Locked (Vector)", vector: "Included", quantum: "Included" },
      { label: "Multiple recipients & custom reports", free: "Locked (Quantum)", pulse: "Locked (Quantum)", vector: "Locked (Quantum)", quantum: "Included" },
    ],
  },
  {
    id: "external_providers",
    title: "17. External Provider Connections",
    defaultOpen: true,
    rows: [
      { label: "External analytics, SEO, ad & monitoring providers", free: "0", pulse: "0", vector: "3", quantum: "Unlimited" },
      { label: "Shopify, WordPress & SDK/CLI count toward external limit?", free: "No (Always Free)", pulse: "No (Always Free)", vector: "No (Always Free)", quantum: "No (Always Free)" },
    ],
  },
  {
    id: "retention",
    title: "18. Data Retention",
    defaultOpen: true,
    rows: [
      { label: "Business Intelligence (BI) data retention", free: "30 days", pulse: "6 months", vector: "12 months", quantum: "24 months" },
      { label: "Logs & activity retention", free: "7 days", pulse: "30 days", vector: "90 days", quantum: "365 days" },
    ],
  },
];
