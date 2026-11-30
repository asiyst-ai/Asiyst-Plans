import Link from "next/link";
import { ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { PlanNavbar, PlanFooter } from "@/components/navigation";

export default function PlansPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9] text-[#3F434C]">
      <PlanNavbar />

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
        <div className="rounded-3xl border border-[#D0CCC6] bg-[#FCFCFD] p-8 sm:p-12 text-center space-y-6 shadow-xs">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D0CCC6] bg-[#C6F36A]/20 px-3.5 py-1.5 text-xs font-bold text-[#171D1B]">
            <Sparkles className="h-4 w-4 text-[#171D1B]" />
            <span>All Features Currently Free</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#3F434C]">
            Plans &amp; Tiers Are Being Restructured
          </h1>

          <p className="text-sm text-[#69736C] max-w-2xl mx-auto leading-relaxed">
            We are currently re-aligning our subscription packages and feature allotments. During this period, all platform capabilities are completely free and available across all accounts.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mx-auto text-left pt-4">
            <div className="flex items-center gap-3 rounded-xl border border-[#D0CCC6] bg-[#F9F9F9] p-3 text-xs font-semibold text-[#3F434C]">
              <CheckCircle2 className="h-4 w-4 text-[#3F434C] shrink-0" />
              <span>Full 3D Avatar &amp; Studio Access</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#D0CCC6] bg-[#F9F9F9] p-3 text-xs font-semibold text-[#3F434C]">
              <CheckCircle2 className="h-4 w-4 text-[#3F434C] shrink-0" />
              <span>Unlimited Custom 3D Avatar Uploads</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#D0CCC6] bg-[#F9F9F9] p-3 text-xs font-semibold text-[#3F434C]">
              <CheckCircle2 className="h-4 w-4 text-[#3F434C] shrink-0" />
              <span>3D Chat, Locomotion &amp; Animations</span>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-[#D0CCC6] bg-[#F9F9F9] p-3 text-xs font-semibold text-[#3F434C]">
              <CheckCircle2 className="h-4 w-4 text-[#3F434C] shrink-0" />
              <span>Knowledge Ingestion &amp; Analytics</span>
            </div>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-[#3F434C] px-6 py-3 text-sm font-bold text-[#FCFCFD] hover:bg-[#2b2e35] transition shadow-sm"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4 text-[#C6F36A]" />
            </Link>
            <Link
              href="/account"
              className="inline-flex items-center gap-2 rounded-xl border border-[#3F434C] bg-[#F9F9F9] px-6 py-3 text-sm font-bold text-[#3F434C] hover:bg-[#D0CCC6]/30 transition"
            >
              <span>My Account</span>
            </Link>
          </div>
        </div>
      </main>

      <PlanFooter />
    </div>
  );
}
