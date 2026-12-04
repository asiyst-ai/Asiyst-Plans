import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, Wallet } from "lucide-react";
import {
  V1_PLAN_CARDS,
  V1_COMPARISON_SECTIONS,
} from "@/features/catalog/canonical-v1";

interface CompactComparisonRow {
  label: string;
  free: string;
  pulse: string;
  vector: string;
  quantum: string;
}

const COMPACT_COMPARISON_ROWS: CompactComparisonRow[] = [
  { label: "Projects", free: "1", pulse: "3", vector: "10", quantum: "50" },
  { label: "Organisations", free: "1", pulse: "1", vector: "3", quantum: "10" },
  { label: "Team seats", free: "1", pulse: "3", vector: "10", quantum: "25" },
  {
    label: "Shopify, WordPress & SDK/CLI",
    free: "Included Free",
    pulse: "Included Free",
    vector: "Included Free",
    quantum: "Included Free",
  },
  {
    label: "AI model tiers",
    free: "Economy",
    pulse: "Economy, Standard",
    vector: "Economy, Standard, Top",
    quantum: "Economy, Standard, Top",
  },
  {
    label: "Knowledge entries / docs",
    free: "25 / 3",
    pulse: "200 / 25",
    vector: "1,000 / 150",
    quantum: "5,000 / 1,000",
  },
  {
    label: "External providers",
    free: "0",
    pulse: "0",
    vector: "3",
    quantum: "Unlimited",
  },
  {
    label: "BI data retention",
    free: "30 days",
    pulse: "6 months",
    vector: "12 months",
    quantum: "24 months",
  },
  {
    label: "White-label & badge removal",
    free: "Visible badge",
    pulse: "Visible badge",
    vector: "White-label",
    quantum: "Full white-label",
  },
];

export function V1LandingPlanCards() {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
      {V1_PLAN_CARDS.map((plan) => (
        <div
          key={plan.slug}
          className={`relative flex flex-col justify-between rounded-2xl border bg-[#FCFCFD] p-5 transition ${
            plan.highlight
              ? "border-[#171D1B] ring-2 ring-[#C6F36A] shadow-md"
              : "border-[#D0CCC6] shadow-xs hover:border-[#AAB6B0]"
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-lg font-extrabold text-[#171D1B]">
                {plan.name}
              </h3>
              {plan.badge && (
                <span className="rounded-full bg-[#171D1B] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C6F36A]">
                  {plan.badge}
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold tracking-tight text-[#171D1B]">
                ${plan.priceUsd}
              </span>
              <span className="text-xs font-medium text-[#69736C]">
                {plan.intervalLabel}
              </span>
            </div>

            <p className="text-xs leading-relaxed text-[#5C6460] line-clamp-2">
              {plan.tagline}
            </p>

            <ul className="space-y-1.5 border-t border-[#E6E3DD] pt-3">
              {plan.highlights.slice(0, 3).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-xs text-[#171D1B]"
                >
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-5">
            <Link
              href={`/checkout?plan=${plan.checkoutSlug}`}
              className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                plan.highlight
                  ? "bg-[#171D1B] text-[#C6F36A] hover:bg-[#2a3330]"
                  : "bg-[#3F434C] text-[#FCFCFD] hover:bg-[#2b2e35]"
              }`}
            >
              <span>{plan.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}

export function V1LandingCompactComparison() {
  return (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-[#D0CCC6] bg-[#FCFCFD] shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#D0CCC6] bg-[#F6F5F0] text-[11px] font-bold uppercase tracking-wider text-[#69736C]">
                <th className="w-2/5 px-5 py-3.5">Key Capability</th>
                <th className="px-4 py-3.5">Free ($0)</th>
                <th className="px-4 py-3.5">Pulse ($24)</th>
                <th className="bg-[#C6F36A]/20 px-4 py-3.5 text-[#171D1B]">
                  Vector ($54)
                </th>
                <th className="px-4 py-3.5">Quantum ($154)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {COMPACT_COMPARISON_ROWS.map((row) => (
                <tr key={row.label} className="hover:bg-[#F9F9F7] transition">
                  <td className="px-5 py-3 font-semibold text-[#171D1B]">
                    {row.label}
                  </td>
                  <td className="px-4 py-3 text-[#3F434C]">{row.free}</td>
                  <td className="px-4 py-3 text-[#3F434C]">{row.pulse}</td>
                  <td className="bg-[#C6F36A]/10 px-4 py-3 font-semibold text-[#171D1B]">
                    {row.vector}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#171D1B]">
                    {row.quantum}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[#D0CCC6] bg-[#F6F5F0] px-5 py-4">
        <p className="text-xs text-[#5C6460]">
          Showing core limits. Compare all{" "}
          <strong className="text-[#171D1B]">
            {V1_COMPARISON_SECTIONS.length} feature &amp; Business Intelligence sections
          </strong>{" "}
          on the full plans page.
        </p>
        <Link
          href="/plans#comparison"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#171D1B] px-4 py-2.5 text-xs font-bold text-[#C6F36A] hover:bg-[#2a3330] transition"
        >
          <span>Explore full comparison</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

export function V1WalletPolicyCallout() {
  const mainAppUrl =
    process.env.NEXT_PUBLIC_MAIN_APP_URL || "https://asiyst.com";
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-[#D0CCC6] bg-[#FCFCFD] p-5 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#171D1B]">
          <Wallet className="h-4 w-4 text-emerald-700" />
          <span>Transparent USD Wallet (No AI Credits)</span>
        </div>
        <p className="text-xs leading-relaxed text-[#5C6460]">
          Fund your organization&apos;s USD wallet and pay only the published rate card for actual AI tokens used — no expiring AI credit bundles.
        </p>
        <a
          href={`${mainAppUrl}/docs/ai-wallet-and-model-routing`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#171D1B] hover:underline pt-1"
        >
          <span>AI Wallet &amp; Routing Docs</span>
          <ArrowRight className="h-3 w-3" />
        </a>
      </div>

      <div className="rounded-2xl border border-[#D0CCC6] bg-[#FCFCFD] p-5 space-y-1.5">
        <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#171D1B]">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>Free BI Insights &amp; Graceful Fallback</span>
        </div>
        <p className="text-xs leading-relaxed text-[#5C6460]">
          Business Intelligence AI insights are platform-funded and never deduct from your wallet. Avatar movement, animations, and guided tours keep running even if your wallet balance is empty.
        </p>
        <a
          href={`${mainAppUrl}/docs/plans-overview`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#171D1B] hover:underline pt-1"
        >
          <span>Plans &amp; Billing Documentation</span>
          <ArrowRight className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}
