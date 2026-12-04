import { PlanNavbar, PlanFooter } from "@/components/navigation";
import { V1PricingComparison } from "@/components/pricing/v1-pricing-comparison";
import { getDodoConfigurationStatus } from "@/lib/payments/dodo";

export const dynamic = "force-dynamic";

export default function AsiystAiPlansComparisonPage() {
  const dodoConfig = getDodoConfigurationStatus();
  const purchasablePlans = {
    free: true,
    pulse: dodoConfig.products.pulse.isConfigured,
    vector: dodoConfig.products.vector.isConfigured,
    quantum: dodoConfig.products.quantum.isConfigured,
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9] text-[#3F434C]">
      <PlanNavbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <V1PricingComparison purchasablePlans={purchasablePlans} />
      </main>
      <PlanFooter />
    </div>
  );
}
