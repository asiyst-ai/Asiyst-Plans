"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Lock,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
  LogIn,
  XCircle,
  Sparkles,
} from "lucide-react";
import { PlanNavbar, PlanFooter } from "@/components/navigation";
import {
  OFFICIAL_PLANS,
  OFFICIAL_PLAN_LIST,
  formatMinorCurrency,
  normalizeOfficialPlanSlug,
} from "@/features/catalog/plans";
import type { OfficialPlanSlug } from "@/types/billing";

const MAIN_APP_URL =
  process.env.NEXT_PUBLIC_MAIN_APP_URL || "https://asiyst.com";

function generateAttemptKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `attempt_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface VerifiedOrderDetails {
  orderId: string;
  paymentState: string;
  isPaymentVerifiedAndActive: boolean;
  retryAllowed: boolean;
  planSlug: OfficialPlanSlug;
  periodStart?: string | null;
  periodEnd?: string | null;
  invoiceNumber?: string | null;
  paymentReference?: string | null;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const initialPlanParam = searchParams.get("plan");
  const checkoutModeParam = searchParams.get("checkout");
  const returnedOrderId = searchParams.get("orderId");
  const ssoErrorParam = searchParams.get("sso_error");

  const [selectedSlug, setSelectedSlug] = React.useState<OfficialPlanSlug>(
    () => normalizeOfficialPlanSlug(initialPlanParam) || "pulse",
  );
  const [attemptKey, setAttemptKey] = React.useState<string>(() =>
    generateAttemptKey(),
  );
  const inFlightMutexRef = React.useRef<boolean>(false);

  const [sessionState, setSessionState] = React.useState<{
    loading: boolean;
    authenticated: boolean;
    purchaseAuthorized: boolean;
    purchaseAuthStatus: string;
    remainingSeconds: number;
    userEmail?: string;
    userFullName?: string;
    organizationName?: string;
    activePlanSlug: OfficialPlanSlug | null;
    hasSubscriptionRecord: boolean;
    isPaidActive: boolean;
    loginUrl: string;
    reauthUrl: string;
  }>({
    loading: true,
    authenticated: false,
    purchaseAuthorized: false,
    purchaseAuthStatus: "missing",
    remainingSeconds: 0,
    activePlanSlug: null,
    hasSubscriptionRecord: false,
    isPaidActive: false,
    loginUrl: `${MAIN_APP_URL}/api/v1/auth/sso/plan/start?returnPath=%2Fcheckout&source=direct_plan_login`,
    reauthUrl: `${MAIN_APP_URL}/api/v1/auth/sso/plan/start?returnPath=%2Fcheckout&source=reauth&reauth=1`,
  });

  const [submitting, setSubmitting] = React.useState(false);
  const [verifyingReturn, setVerifyingReturn] = React.useState<boolean>(
    Boolean(checkoutModeParam === "return" && returnedOrderId),
  );
  const [verifiedOrder, setVerifiedOrder] =
    React.useState<VerifiedOrderDetails | null>(null);

  const [statusMessage, setStatusMessage] = React.useState<{
    type:
      | "success"
      | "error"
      | "info"
      | "pending"
      | "login_required"
      | "purchase_expired";
    code?: string;
    text: string;
    orderId?: string;
  } | null>(() => {
    if (ssoErrorParam) {
      return {
        type: "purchase_expired",
        code: ssoErrorParam.toUpperCase(),
        text:
          ssoErrorParam === "sso_code_expired"
            ? "Your authentication handoff expired before completion. Please sign in again to continue purchasing."
            : ssoErrorParam === "sso_code_already_used"
              ? "That single-use sign-in link was already used. Please sign in again to start a fresh purchase session."
              : "Unable to verify your authentication handoff. Please sign in again to continue.",
      };
    }
    return null;
  });

  // Load & refresh server-verified authentication + 15-minute purchase authorization
  const loadSession = React.useCallback(
    async (planForReturn: OfficialPlanSlug) => {
      const returnPath = `/checkout?plan=${encodeURIComponent(planForReturn)}`;
      try {
        const res = await fetch(
          `/api/v1/auth/session?returnPath=${encodeURIComponent(returnPath)}&plan=${encodeURIComponent(planForReturn)}`,
          { cache: "no-store" },
        );
        const body = await res.json();
        const data = body?.data;
        const isAuthorized = Boolean(data?.purchaseAuthorized);
        const activePlan = normalizeOfficialPlanSlug(
          data?.activeSubscription?.plan,
        );
        const hasSubRecord = Boolean(
          data?.activeSubscription?.hasSubscriptionRecord,
        );
        setSessionState({
          loading: false,
          authenticated: Boolean(data?.authenticated),
          purchaseAuthorized: isAuthorized,
          purchaseAuthStatus: String(
            data?.purchaseAuthorization?.status || "missing",
          ),
          remainingSeconds: Number(
            data?.purchaseAuthorization?.remainingSeconds || 0,
          ),
          userEmail: data?.user?.email,
          userFullName: data?.user?.fullName,
          organizationName: data?.organization?.name,
          activePlanSlug: activePlan,
          hasSubscriptionRecord: hasSubRecord,
          isPaidActive: Boolean(data?.activeSubscription?.isPaidActive),
          loginUrl:
            data?.loginUrl ||
            `${MAIN_APP_URL}/api/v1/auth/sso/plan/start?returnPath=${encodeURIComponent(returnPath)}&plan=${planForReturn}&source=direct_plan_login`,
          reauthUrl:
            data?.reauthUrl ||
            `${MAIN_APP_URL}/api/v1/auth/sso/plan/start?returnPath=${encodeURIComponent(returnPath)}&plan=${planForReturn}&source=reauth&reauth=1`,
        });
        if (isAuthorized || (hasSubRecord && activePlan === planForReturn)) {
          setStatusMessage((prev) =>
            prev?.type === "purchase_expired" || prev?.type === "login_required"
              ? null
              : prev,
          );
          if (typeof window !== "undefined" && window.location.search.includes("sso_error=")) {
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete("sso_error");
            window.history.replaceState({}, "", `${cleanUrl.pathname}${cleanUrl.search}`);
          }
        }
      } catch {
        setSessionState((prev) => ({
          ...prev,
          loading: false,
          authenticated: false,
          purchaseAuthorized: false,
        }));
      }
    },
    [],
  );

  React.useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void loadSession(selectedSlug);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [loadSession, selectedSlug]);

  // Countdown tick for short-lived 15-minute purchase authorization
  React.useEffect(() => {
    if (!sessionState.purchaseAuthorized || sessionState.remainingSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setSessionState((prev) => {
        if (!prev.purchaseAuthorized) return prev;
        if (prev.remainingSeconds <= 1) {
          return {
            ...prev,
            purchaseAuthorized: false,
            purchaseAuthStatus: "expired",
            remainingSeconds: 0,
          };
        }
        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1,
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [sessionState.purchaseAuthorized, sessionState.remainingSeconds]);

  // Reconcile order status server-side when returning from Dodo Payments (NEVER trust URL params alone!)
  const checkReturnedOrderStatus = React.useCallback(async (orderId: string) => {
    setVerifyingReturn(true);
    try {
      const res = await fetch(
        `/api/v1/checkout/${encodeURIComponent(orderId)}?reconcile=1`,
        { cache: "no-store" },
      );
      if (!res.ok) {
        setVerifyingReturn(false);
        return false;
      }
      const payload = await res.json();
      const data = payload?.data;
      const paymentState = String(data?.paymentState || "checkout_pending");
      const isVerified = Boolean(data?.isPaymentVerifiedAndActive);
      const orderPlan =
        normalizeOfficialPlanSlug(data?.order?.plan_slug) || "pulse";

      setVerifiedOrder({
        orderId,
        paymentState,
        isPaymentVerifiedAndActive: isVerified,
        retryAllowed: Boolean(data?.retryAllowed),
        planSlug: orderPlan,
        periodStart: data?.subscription?.current_period_start || null,
        periodEnd: data?.subscription?.current_period_end || null,
        invoiceNumber: data?.invoice?.invoice_number || null,
        paymentReference:
          data?.invoice?.provider_payment_id ||
          data?.order?.provider_checkout_id ||
          orderId,
      });

      if (isVerified) {
        setStatusMessage({
          type: "success",
          text: `${OFFICIAL_PLANS[orderPlan].name} has been verified and activated for your organization!`,
          orderId,
        });
        setVerifyingReturn(false);
        return true;
      }

      if (paymentState === "payment_failed") {
        setStatusMessage({
          type: "error",
          code: "PAYMENT_FAILED",
          text: "Payment unsuccessful. No subscription has been activated and no paid benefits were granted. You may safely retry below.",
          orderId,
        });
        setAttemptKey(generateAttemptKey());
        setVerifyingReturn(false);
        return true;
      }

      if (paymentState === "expired") {
        setStatusMessage({
          type: "purchase_expired",
          code: "CHECKOUT_EXPIRED",
          text: "Purchase session expired. No new payment was initiated. Sign in again to continue purchasing.",
          orderId,
        });
        setVerifyingReturn(false);
        return true;
      }

      if (paymentState === "payment_cancelled") {
        setStatusMessage({
          type: "info",
          code: "CHECKOUT_CANCELLED",
          text: "Your checkout session was cancelled. No charges were made and your current plan remains unchanged.",
          orderId,
        });
        setAttemptKey(generateAttemptKey());
        setVerifyingReturn(false);
        return true;
      }

      // Still pending provider confirmation
      setStatusMessage({
        type: "pending",
        code: "PAYMENT_VERIFICATION_PENDING",
        text: "Payment is being verified with Dodo Payments. Please do not initiate another payment while verification completes.",
        orderId,
      });
      return false;
    } catch {
      setVerifyingReturn(false);
      return false;
    }
  }, []);

  React.useEffect(() => {
    if (!returnedOrderId) return;
    let cancelled = false;

    if (checkoutModeParam === "cancelled") {
      void fetch(`/api/v1/checkout/${encodeURIComponent(returnedOrderId)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      })
        .then((r) => r.json())
        .then((res) => {
          if (cancelled) return;
          if (res?.data?.activated) {
            void checkReturnedOrderStatus(returnedOrderId);
          } else {
            setStatusMessage({
              type: "info",
              text: "Your previous checkout session was cancelled safely. No charges were made and your current entitlements remain unchanged.",
            });
            setAttemptKey(generateAttemptKey());
          }
        })
        .catch(() => undefined);
      return () => {
        cancelled = true;
      };
    }

    if (checkoutModeParam === "return") {
      let polls = 0;
      const runPoll = async () => {
        if (cancelled) return;
        const settled = await checkReturnedOrderStatus(returnedOrderId);
        polls += 1;
        if (!settled && !cancelled && polls < 8) {
          window.setTimeout(runPoll, 3000);
        } else if (!cancelled) {
          setVerifyingReturn(false);
        }
      };
      void Promise.resolve().then(() => {
        if (!cancelled) {
          void runPoll();
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [checkoutModeParam, returnedOrderId, checkReturnedOrderStatus]);

  const selectedPlan = OFFICIAL_PLANS[selectedSlug];
  const priceDisplay = formatMinorCurrency(
    selectedPlan.priceMinor,
    selectedPlan.currency,
    true,
  );

  const isSelectedPlanAlreadyActive =
    sessionState.authenticated &&
    ((sessionState.hasSubscriptionRecord &&
      sessionState.activePlanSlug === selectedSlug) ||
      (statusMessage?.type === "success" && !returnedOrderId));

  const isPurchaseCompletedNeedsConfirm =
    sessionState.authenticated &&
    !sessionState.purchaseAuthorized &&
    !isSelectedPlanAlreadyActive &&
    statusMessage?.type !== "success" &&
    sessionState.purchaseAuthStatus === "completed";

  const isPurchaseExpired =
    sessionState.authenticated &&
    !sessionState.purchaseAuthorized &&
    !isSelectedPlanAlreadyActive &&
    statusMessage?.type !== "success" &&
    (sessionState.purchaseAuthStatus === "expired" ||
      sessionState.purchaseAuthStatus === "abandoned" ||
      sessionState.purchaseAuthStatus === "revoked");

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Synchronous mutex prevents rapid double-clicks within the same millisecond
    if (inFlightMutexRef.current || submitting || verifyingReturn) {
      return;
    }

    if (!sessionState.authenticated) {
      setStatusMessage({
        type: "login_required",
        code: "ASIYST_LOGIN_REQUIRED",
        text: "Sign in to Asiyst to buy a plan.",
      });
      window.location.assign(sessionState.loginUrl);
      return;
    }

    if (!sessionState.purchaseAuthorized) {
      setStatusMessage({
        type: "purchase_expired",
        code: "PURCHASE_AUTHORIZATION_EXPIRED",
        text: "Purchase session expired. No new payment was initiated. Sign in again to continue purchasing.",
      });
      return;
    }

    inFlightMutexRef.current = true;
    setSubmitting(true);
    setStatusMessage(null);

    try {
      if (selectedSlug === "zero") {
        const res = await fetch("/api/v1/checkout/free-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });
        const payload = await res.json();

        if (res.status === 401) {
          const isExpired =
            payload?.error?.code === "PURCHASE_AUTHORIZATION_EXPIRED" ||
            payload?.error?.code === "PURCHASE_AUTHORIZATION_ALREADY_USED";
          setStatusMessage({
            type: isExpired ? "purchase_expired" : "login_required",
            code: payload?.error?.code,
            text:
              payload?.error?.message ||
              "Sign in to Asiyst to activate this plan.",
          });
          await loadSession(selectedSlug);
        } else if (!res.ok) {
          setStatusMessage({
            type: "error",
            code: payload?.error?.code,
            text:
              payload?.error?.message ||
              "Unable to activate Asiyst Zero. Ensure you are an organization owner or billing administrator.",
          });
        } else {
          setStatusMessage({
            type: "success",
            text: payload?.data?.alreadyActive
              ? "Asiyst Zero is already active for your organization."
              : "Asiyst Zero ($0) has been activated for your organization! Your entitlements are active in Asiyst-WEB.",
          });
          await loadSession(selectedSlug);
        }
        inFlightMutexRef.current = false;
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/v1/checkout/session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": attemptKey,
        },
        body: JSON.stringify({
          plan: selectedSlug,
          idempotencyKey: attemptKey,
        }),
      });
      const payload = await res.json();

      if (res.status === 401) {
        const isExpired =
          payload?.error?.code === "PURCHASE_AUTHORIZATION_EXPIRED" ||
          payload?.error?.code === "PURCHASE_AUTHORIZATION_ALREADY_USED";
        setStatusMessage({
          type: isExpired ? "purchase_expired" : "login_required",
          code: payload?.error?.code,
          text:
            payload?.error?.message ||
            "Your purchase session expired. Sign in again on Asiyst to continue purchasing.",
        });
        await loadSession(selectedSlug);
        inFlightMutexRef.current = false;
        setSubmitting(false);
        return;
      }

      if (!res.ok) {
        const errCode = payload?.error?.code;
        setStatusMessage({
          type:
            errCode === "PAYMENT_VERIFICATION_IN_PROGRESS" ? "pending" : "error",
          code: errCode,
          orderId: payload?.error?.details?.orderId,
          text:
            payload?.error?.message ||
            "Unable to start Dodo Payments checkout session.",
        });
        if (errCode !== "PAYMENT_VERIFICATION_IN_PROGRESS") {
          setAttemptKey(generateAttemptKey());
        }
        inFlightMutexRef.current = false;
        setSubmitting(false);
        return;
      }

      if (payload?.data?.alreadyPaidAndActivated) {
        setStatusMessage({
          type: "success",
          orderId: payload.data.orderId,
          text: "Your previous payment was already confirmed and your subscription is now active! No duplicate charge was created.",
        });
        inFlightMutexRef.current = false;
        setSubmitting(false);
        return;
      }

      if (payload?.data?.checkoutUrl) {
        // Keep button locked during browser navigation to Dodo Payments so a second click is impossible
        window.location.assign(payload.data.checkoutUrl);
        return;
      }

      inFlightMutexRef.current = false;
      setSubmitting(false);
    } catch {
      setStatusMessage({
        type: "error",
        text: "A network error occurred while communicating with the Asiyst Plan billing server. Please check your connection before retrying.",
      });
      inFlightMutexRef.current = false;
      setSubmitting(false);
    }
  }

  // Verified Post-Payment Confirmation View (Phase 9)
  if (verifiedOrder?.isPaymentVerifiedAndActive) {
    const activePlan = OFFICIAL_PLANS[verifiedOrder.planSlug];
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border-2 border-[#171D1B] bg-[#FCFCFD] p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#171D1B] text-[#C6F36A]">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-emerald-700">
              Verified Payment Confirmation
            </span>
            <h1 className="text-2xl font-extrabold text-[#171D1B]">
              Payment Successful · {activePlan.name} Activated
            </h1>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[#69736C]">
          Your payment has been cryptographically verified with Dodo Payments and your organization&apos;s{" "}
          <strong className="text-[#171D1B]">{activePlan.name}</strong> entitlements are now active across Asiyst-WEB. A confirmation email and official receipt have been queued for your billing contacts.
        </p>

        <div className="rounded-2xl border border-[#D0CCC6] bg-[#F9F9F9] p-5 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#69736C]">Activated Plan</span>
            <span className="font-bold text-[#171D1B]">{activePlan.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#69736C]">Amount Verified</span>
            <span className="font-bold text-[#171D1B]">
              {formatMinorCurrency(activePlan.priceMinor, "USD", true)} USD / month
            </span>
          </div>
          {verifiedOrder.periodStart && verifiedOrder.periodEnd && (
            <div className="flex justify-between">
              <span className="text-[#69736C]">Subscription Period</span>
              <span className="font-mono text-[#171D1B]">
                {verifiedOrder.periodStart.slice(0, 10)} →{" "}
                {verifiedOrder.periodEnd.slice(0, 10)}
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#69736C]">Payment Reference</span>
            <span className="font-mono text-[#171D1B]">
              {verifiedOrder.paymentReference}
            </span>
          </div>
          {verifiedOrder.invoiceNumber && (
            <div className="flex justify-between">
              <span className="text-[#69736C]">Official Receipt #</span>
              <span className="font-mono font-bold text-[#171D1B]">
                {verifiedOrder.invoiceNumber}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href="/account/invoices"
            className="inline-flex items-center gap-2 rounded-xl bg-[#171D1B] px-5 py-3 text-xs font-bold text-[#FCFCFD] hover:bg-[#2d3431] transition"
          >
            <FileText className="h-4 w-4 text-[#C6F36A]" />
            <span>View &amp; Download Receipt</span>
          </Link>
          <Link
            href="/account/subscriptions"
            className="inline-flex items-center gap-2 rounded-xl border border-[#3F434C] bg-[#F9F9F9] px-5 py-3 text-xs font-bold text-[#3F434C] hover:bg-[#D0CCC6]/35 transition"
          >
            <span>Manage Subscription</span>
          </Link>
          <a
            href={`${MAIN_APP_URL}/dashboard/settings?tab=billing`}
            className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-bold text-[#3F434C] hover:underline"
          >
            <span>Return to Asiyst Dashboard</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-[#D0CCC6] bg-[#FCFCFD] p-8 sm:p-12 text-center space-y-6 shadow-xs">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#D0CCC6] bg-[#C6F36A]/20 px-3.5 py-1.5 text-xs font-bold text-[#171D1B]">
        <Sparkles className="h-4 w-4 text-[#171D1B]" />
        <span>Free Platform Preview</span>
      </div>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#3F434C]">
        No Checkout Required
      </h1>
      <p className="text-sm text-[#69736C] leading-relaxed max-w-xl mx-auto">
        Subscription plans and checkout are currently paused while plan packages are being restructured. All platform features—including 3D avatars, custom uploads, Avatar Studio, 3D chat, visitor locomotion, website crawling, and analytics—are completely free and unlocked across all accounts.
      </p>
      <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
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
          <span>View Account Status</span>
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F9F9] text-[#3F434C]">
      <PlanNavbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <React.Suspense
          fallback={
            <div className="rounded-2xl border border-[#D0CCC6] bg-[#FCFCFD] p-12 text-center text-sm text-[#69736C]">
              Loading checkout configuration...
            </div>
          }
        >
          <CheckoutContent />
        </React.Suspense>
      </main>
      <PlanFooter />
    </div>
  );
}
