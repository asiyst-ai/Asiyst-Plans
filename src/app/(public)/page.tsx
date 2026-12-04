import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  CreditCard,
} from "lucide-react";
import { PlanNavbar, PlanFooter } from "@/components/navigation";
import {
  V1LandingPlanCards,
  V1LandingCompactComparison,
  V1WalletPolicyCallout,
} from "@/components/pricing/v1-landing-pricing";

const FAQ_ITEMS = [
  {
    q: "When do my purchased plan benefits activate in Asiyst-WEB?",
    a: "Paid plan benefits activate automatically as soon as your payment is confirmed through our verified backend webhook. Simply returning to a success URL or creating a pending checkout never unlocks paid quotas prematurely.",
  },
  {
    q: "Does my subscription belong to a single project or my whole organization?",
    a: "Your organization owns the subscription. All projects belonging to your organization inherit your active plan entitlements — up to 1 project on Free, 3 projects on Pulse, 10 projects on Vector, and 50 projects on Quantum.",
  },
  {
    q: "Are AI Credits included in Free, Pulse, Vector, or Quantum?",
    a: "No. Asiyst does not sell expiring AI credit allowances. Fund your organization's USD wallet and pay only the published rate card for actual Economy, Standard, or Top model tokens used. Business Intelligence AI insights are platform-funded and never deduct from your wallet.",
  },
  {
    q: "What happens to my projects and files if I downgrade or cancel?",
    a: "When you downgrade or cancel, you retain full paid access until the end of your current monthly billing period. When the lower tier becomes effective, existing projects, knowledge files, and avatars are never automatically deleted — new operations are simply governed by your new tier's limits.",
  },
  {
    q: "Do I need an Asiyst account before purchasing a subscription?",
    a: "Yes. You can browse and compare all plans freely, and before completing payment or activating a plan, you must sign in with your Asiyst account so the subscription attaches to your organization.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9] text-[#3F434C]">
      <PlanNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-[#D0CCC6] bg-[#FCFCFD] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D0CCC6] bg-[#F9F9F9] px-3.5 py-1.5 text-xs font-semibold text-[#3F434C]">
                <span className="h-2 w-2 rounded-full bg-[#C6F36A] ring-2 ring-[#3F434C]" />
                <span>Shopify, WordPress &amp; SDK/CLI included free on every plan</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight text-[#3F434C] sm:text-5xl lg:text-6xl leading-tight">
                Your Asiyst subscriptions, all in one place.
              </h1>

              <p className="text-base sm:text-lg text-[#69736C] leading-relaxed">
                Explore Asiyst plans, unlock the capabilities you need, and manage your subscriptions from one account.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                <Link
                  href="/plans"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#3F434C] px-6 py-3 text-sm font-bold text-[#FCFCFD] hover:bg-[#2b2e35] transition shadow-sm"
                >
                  <span>Explore plans</span>
                  <ArrowRight className="h-4 w-4 text-[#C6F36A]" />
                </Link>
                <Link
                  href="/account/subscriptions"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#3F434C] bg-[#F9F9F9] px-6 py-3 text-sm font-bold text-[#3F434C] hover:bg-[#D0CCC6]/30 transition"
                >
                  <span>Manage subscriptions</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Product Overview Bar */}
        <section className="border-b border-[#D0CCC6] bg-[#F9F9F9] py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div className="flex items-center gap-3.5 rounded-xl border border-[#D0CCC6] bg-[#FCFCFD] p-4">
                <Sparkles className="h-5 w-5 text-[#3F434C] shrink-0" />
                <div>
                  <div className="text-xs font-bold text-[#3F434C]">
                    Asiyst AI Platform
                  </div>
                  <div className="text-[11px] text-[#69736C]">
                    3D Website Assistant, Knowledge Engine &amp; Business Intelligence
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3.5 rounded-xl border border-[#D0CCC6] bg-[#FCFCFD] p-4">
                <ShieldCheck className="h-5 w-5 text-[#3F434C] shrink-0" />
                <div>
                  <div className="text-xs font-bold text-[#3F434C]">
                    Verified Entitlement Activation
                  </div>
                  <div className="text-[11px] text-[#69736C]">
                    Synchronized directly with Asiyst-WEB after payment verification
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3.5 rounded-xl border border-[#D0CCC6] bg-[#FCFCFD] p-4">
                <CreditCard className="h-5 w-5 text-[#3F434C] shrink-0" />
                <div>
                  <div className="text-xs font-bold text-[#3F434C]">
                    Transparent Monthly Billing
                  </div>
                  <div className="text-[11px] text-[#69736C]">
                    Predictable fixed limits + pay-as-you-go USD wallet for AI tokens
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Canonical V1 Plans Preview Section */}
        <section id="official-plans" className="py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#69736C]">
                  Official Subscription Plans
                </span>
                <h2 className="text-3xl font-extrabold tracking-tight text-[#171D1B]">
                  Choose the right Asiyst AI plan
                </h2>
                <p className="text-sm text-[#69736C]">
                  Start with Free ($0) or scale with Pulse ($24), Vector ($54), and Quantum ($154).
                </p>
              </div>
              <Link
                href="/plans"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171D1B] hover:underline shrink-0"
              >
                <span>View all plan details</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <V1LandingPlanCards />

            <V1WalletPolicyCallout />
          </div>
        </section>

        {/* Compact Comparison Section */}
        <section className="border-t border-[#D0CCC6] bg-[#FCFCFD] py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#69736C]">
                  At-a-Glance Comparison
                </span>
                <h2 className="text-2xl font-extrabold text-[#171D1B] mt-1">
                  Key Limits &amp; Capabilities
                </h2>
              </div>
              <Link
                href="/plans#comparison"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#171D1B] hover:underline"
              >
                <span>Explore full 18-section comparison</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <V1LandingCompactComparison />
          </div>
        </section>

        {/* Billing Information & FAQ */}
        <section className="border-t border-[#D0CCC6] bg-[#F9F9F9] py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold text-[#3F434C]">
                Frequently Asked Questions &amp; Subscription Policy
              </h2>
              <p className="text-xs text-[#69736C]">
                How organization subscriptions, payment verification, and Asiyst-WEB entitlements work together.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {FAQ_ITEMS.map((item) => (
                <div
                  key={item.q}
                  className="rounded-2xl border border-[#D0CCC6] bg-[#FCFCFD] p-6 space-y-2"
                >
                  <h3 className="text-sm font-bold text-[#3F434C] flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#3F434C] shrink-0" />
                    <span>{item.q}</span>
                  </h3>
                  <p className="text-xs leading-relaxed text-[#69736C] pl-6">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PlanFooter />
    </div>
  );
}
