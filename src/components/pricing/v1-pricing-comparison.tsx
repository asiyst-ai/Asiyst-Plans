"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  Sparkles,
  Wallet,
  ShieldCheck,
} from "lucide-react";
import {
  V1_PLAN_CARDS,
  V1_COMPARISON_SECTIONS,
  PLAN_CONTRACT_VERSION,
} from "@/features/catalog/canonical-v1";

export interface PurchasablePlansMap {
  free: boolean;
  pulse: boolean;
  vector: boolean;
  quantum: boolean;
}

export function V1PricingComparison({
  purchasablePlans = { free: true, pulse: true, vector: true, quantum: true },
}: {
  purchasablePlans?: PurchasablePlansMap;
}) {
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const s of V1_COMPARISON_SECTIONS) {
      initial[s.id] = Boolean(s.defaultOpen);
    }
    return initial;
  });

  const allExpanded = V1_COMPARISON_SECTIONS.every((s) => openSections[s.id]);

  const toggleSection = (id: string) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAll = () => {
    const nextState = !allExpanded;
    const next: Record<string, boolean> = {};
    for (const s of V1_COMPARISON_SECTIONS) {
      next[s.id] = nextState;
    }
    setOpenSections(next);
  };

  const renderCell = (val: string) => {
    const isLocked = val.toLowerCase().startsWith("locked");
    if (isLocked) {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-[#8A8F98]">
          <Lock className="h-3 w-3 shrink-0" />
          <span>{val}</span>
        </span>
      );
    }
    return <span className="text-xs font-medium text-[#171D1B]">{val}</span>;
  };

  return (
    <div className="space-y-14">
      {/* Hero */}
      <section className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D0CCC6] bg-[#C6F36A]/25 px-3.5 py-1 text-xs font-bold text-[#171D1B]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>Shopify, WordPress &amp; SDK/CLI included free on every plan</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#171D1B]">
          Transparent Plans &amp; Business Intelligence
        </h1>
        <p className="text-sm sm:text-base text-[#5C6460] leading-relaxed">
          Start free and scale with predictable fixed limits, first-party website intelligence, and a transparent USD wallet for AI inference — with zero credit allowances or hidden markups.
        </p>
      </section>

      {/* 4 Plan Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {V1_PLAN_CARDS.map((plan) => (
          <div
            key={plan.slug}
            className={`relative rounded-2xl border p-6 flex flex-col justify-between bg-[#FCFCFD] transition ${
              plan.highlight
                ? "border-[#171D1B] ring-2 ring-[#C6F36A] shadow-md"
                : "border-[#D0CCC6] shadow-xs"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#171D1B]">{plan.name}</h2>
                {plan.badge && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#171D1B] text-[#C6F36A] text-[10px] font-bold uppercase tracking-wider">
                    {plan.badge}
                  </span>
                )}
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-4xl font-extrabold tracking-tight text-[#171D1B]">
                  ${plan.priceUsd}
                </span>
                <span className="text-xs font-medium text-[#69736C]">{plan.intervalLabel}</span>
              </div>

              <p className="text-xs text-[#5C6460] leading-relaxed">{plan.tagline}</p>

              <ul className="space-y-2 pt-2 border-t border-[#E6E3DD]">
                {plan.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-[#171D1B]">
                    <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6">
              {purchasablePlans[plan.slug] ? (
                <Link
                  href={`/checkout?plan=${plan.checkoutSlug}`}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    plan.highlight
                      ? "bg-[#171D1B] text-[#C6F36A] hover:bg-[#2a3330]"
                      : "bg-[#3F434C] text-[#FCFCFD] hover:bg-[#2b2e35]"
                  }`}
                >
                  <span>{plan.ctaLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  title="This plan is temporarily unavailable for purchase."
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold bg-[#E6E3DD] text-[#69736C] cursor-not-allowed"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Temporarily Unavailable</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* USD Wallet & AI Inference Policy Callout */}
      <section className="rounded-2xl border border-[#D0CCC6] bg-[#FCFCFD] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#171D1B]">
            <Wallet className="h-4 w-4 text-emerald-700" />
            <span>Transparent USD Wallet (No AI Credits)</span>
          </div>
          <p className="text-xs text-[#5C6460] leading-relaxed">
            Asiyst does not sell expiring AI credit allowances. Fund your organization&apos;s USD wallet and pay only the published rate card for the actual Economy, Standard, or Top model tokens used per request.
          </p>
          <a
            href={`${process.env.NEXT_PUBLIC_MAIN_APP_URL || "https://asiyst.com"}/docs/ai-wallet-and-model-routing`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#171D1B] hover:underline pt-1"
          >
            <span>Read AI Wallet &amp; Model Routing Docs</span>
            <ArrowRight className="h-3 w-3" />
          </a>
        </div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#171D1B]">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>Graceful Fallback &amp; Free BI Insights</span>
          </div>
          <p className="text-xs text-[#5C6460] leading-relaxed">
            AI Business Intelligence insight generation never deducts from your wallet. If your wallet balance cannot cover a higher model tier, Asiyst automatically falls back to Economy; if Economy cannot be covered, only AI Q&amp;A pauses while avatar movement, animations, guided tours, and on-site actions keep running.
          </p>
          <a
            href={`${process.env.NEXT_PUBLIC_MAIN_APP_URL || "https://asiyst.com"}/docs/bi-and-exports-by-plan`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#171D1B] hover:underline pt-1"
          >
            <span>Read BI, Exports &amp; Retention Guide</span>
            <ArrowRight className="h-3 w-3" />
          </a>
        </div>
      </section>

      {/* Complete 18-Section Interactive Feature Comparison */}
      <section id="comparison" className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-[#171D1B]">
              Full Plan &amp; Business Intelligence Comparison
            </h2>
            <p className="text-xs text-[#69736C]">
              Canonical Entitlement Contract v{PLAN_CONTRACT_VERSION} — every entitlement is enforced server-side.
            </p>
          </div>
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D0CCC6] bg-[#FCFCFD] px-3 py-1.5 text-xs font-semibold text-[#171D1B] hover:bg-[#EFECE6] transition"
          >
            {allExpanded ? "Collapse All Categories" : "Expand All 18 Sections"}
          </button>
        </div>

        <div className="space-y-3">
          {V1_COMPARISON_SECTIONS.map((section) => {
            const isOpen = Boolean(openSections[section.id]);
            return (
              <div
                key={section.id}
                className="rounded-xl border border-[#D0CCC6] bg-[#FCFCFD] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-5 py-3.5 flex items-center justify-between text-left bg-[#F6F5F0] hover:bg-[#EFECE6] transition"
                  aria-expanded={isOpen}
                >
                  <span className="text-sm font-bold text-[#171D1B]">{section.title}</span>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-[#5C6460]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#5C6460]" />
                  )}
                </button>

                {isOpen && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[680px]">
                      <thead>
                        <tr className="border-b border-[#E6E3DD] bg-[#FCFCFD] text-[11px] font-bold uppercase tracking-wider text-[#69736C]">
                          <th className="py-2.5 px-5 w-2/5">Capability / Metric</th>
                          <th className="py-2.5 px-4">Free ($0)</th>
                          <th className="py-2.5 px-4">Pulse ($24)</th>
                          <th className="py-2.5 px-4">Vector ($54)</th>
                          <th className="py-2.5 px-4">Quantum ($154)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE6]">
                        {section.rows.map((row) => (
                          <tr key={row.label} className="hover:bg-[#F9F9F7]">
                            <td className="py-3 px-5 text-xs font-semibold text-[#171D1B]">
                              {row.label}
                            </td>
                            <td className="py-3 px-4">{renderCell(row.free)}</td>
                            <td className="py-3 px-4">{renderCell(row.pulse)}</td>
                            <td className="py-3 px-4">{renderCell(row.vector)}</td>
                            <td className="py-3 px-4">{renderCell(row.quantum)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
