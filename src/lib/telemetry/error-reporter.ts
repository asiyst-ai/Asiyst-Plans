/**
 * Asiyst Plan — Centralized Error & Operational Telemetry Reporter
 *
 * Reports authentication, checkout, webhook, and entitlement synchronization
 * failures to the central Asiyst-WEB telemetry ingestion endpoint
 * (POST /api/v1/telemetry) under sourceProduct: "ASIYST_PLAN".
 *
 * Security:
 * - Never transmits payment credentials, card details, or raw tokens.
 * - Uses bounded 3s timeouts and fail-open error handling so checkout/auth
 *   flows are never disrupted by telemetry outages.
 */

export interface PlanErrorReport {
  eventType: string;
  errorCode: string;
  message: string;
  component: string;
  severity?: "WARNING" | "ERROR" | "CRITICAL";
  userId?: string | null;
  organizationId?: string | null;
  subscriptionId?: string | null;
  requestId?: string | null;
  metadata?: Record<string, unknown>;
}

export async function reportPlanError(input: PlanErrorReport): Promise<void> {
  try {
    const baseUrl = (
      process.env.ASIYST_WEB_URL ||
      process.env.NEXT_PUBLIC_ASIYST_WEB_URL ||
      "https://asiyst.com"
    ).replace(/\/+$/, "");

    const secret =
      process.env.ASIYST_TELEMETRY_SECRET ||
      process.env.ASIYST_PLAN_SSO_SECRET ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      "";

    if (!secret) return;

    const payload = {
      contractVersion: "1.0",
      idempotencyKey: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      source: "PLAN",
      sourceProduct: "ASIYST_PLAN",
      clientVersion: process.env.npm_package_version || "1.0.0",
      events: [
        {
          eventType: input.eventType,
          category: "billing",
          name: `Asiyst Plan: ${input.errorCode}`,
          severity: input.severity || "ERROR",
          status: "FAILED",
          message: input.message.slice(0, 500),
          source: "PLAN",
          sourceProduct: "ASIYST_PLAN",
          sourceComponent: input.component,
          occurredAt: new Date().toISOString(),
          requestId: input.requestId || undefined,
          errorCode: input.errorCode,
          errorMessage: input.message.slice(0, 500),
          metadata: {
            product: "Asiyst Plan",
            subscriptionId: input.subscriptionId || undefined,
            ...(input.metadata || {}),
          },
        },
      ],
    };

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), 3000) : null;

    try {
      await fetch(`${baseUrl}/api/v1/telemetry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Asiyst-Telemetry-Secret": secret,
          ...(input.userId ? { "X-Asiyst-User-Id": input.userId } : {}),
          ...(input.organizationId ? { "X-Asiyst-Organization-Id": input.organizationId } : {}),
        },
        body: JSON.stringify(payload),
        signal: controller?.signal,
      });
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  } catch {
    // Telemetry must never break checkout or billing flows
  }
}
