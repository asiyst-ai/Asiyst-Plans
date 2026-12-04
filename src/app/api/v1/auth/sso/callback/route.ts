import { NextResponse, type NextRequest } from "next/server";
import { enforceRateLimit, jsonError } from "@/lib/auth/session";
import {
  ACCOUNT_SESSION_TTL_SECONDS,
  PURCHASE_AUTH_TTL_SECONDS,
  consumeSsoHandoffCode,
  setPlanAuthCookies,
} from "@/lib/auth/sso";
import { reportPlanError } from "@/lib/telemetry/error-reporter";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rateLimited = enforceRateLimit(request, 15, "sso-callback");
  if (rateLimited) return rateLimited;

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const wantsJson =
    request.headers.get("accept")?.includes("application/json") ||
    request.nextUrl.searchParams.get("format") === "json";

  const consumed = await consumeSsoHandoffCode({ code, state });

  if (!consumed.ok) {
    console.error(
      `[asiyst-plan:sso-callback] Verification failed (${consumed.status} ${consumed.code}): ${consumed.message}`,
    );
    void reportPlanError({
      eventType: "plan.sso.callback_failed",
      errorCode: "PLAN_SSO_CALLBACK_FAILED",
      message: consumed.message || `SSO callback failed (${consumed.code})`,
      component: "sso-callback",
      severity: consumed.status >= 500 ? "CRITICAL" : "ERROR",
      metadata: {
        httpStatus: consumed.status,
        ssoErrorCode: consumed.code,
      },
    });
    if (wantsJson) {
      return jsonError(consumed.status, consumed.code, consumed.message);
    }

    const appOrigin =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.nextUrl.origin ||
      "https://plan.asiyst.com";
    const fallbackUrl = new URL("/checkout", appOrigin);
    fallbackUrl.searchParams.set("sso_error", consumed.code.toLowerCase());
    const errRes = NextResponse.redirect(fallbackUrl, 302);
    errRes.headers.set(
      "Cache-Control",
      "private, no-cache, no-store, must-revalidate, max-age=0",
    );
    errRes.headers.set("Referrer-Policy", "no-referrer");
    return errRes;
  }

  const appOrigin =
    process.env.NEXT_PUBLIC_APP_URL ||
    request.nextUrl.origin ||
    "https://plan.asiyst.com";
  const targetUrl = new URL(consumed.destinationPath, appOrigin);
  if (
    consumed.organizationId &&
    !targetUrl.searchParams.has("organizationId") &&
    (targetUrl.pathname.startsWith("/account") ||
      targetUrl.pathname.startsWith("/checkout"))
  ) {
    targetUrl.searchParams.set("organizationId", consumed.organizationId);
  }

  const response = wantsJson
    ? NextResponse.json({
        data: {
          authenticated: true,
          purchaseAuthorized: true,
          userId: consumed.userId,
          organizationId: consumed.organizationId,
          destinationPath: consumed.destinationPath,
          purchaseExpiresAt: consumed.purchaseExpiresAt,
        },
      })
    : NextResponse.redirect(targetUrl, 302);

  setPlanAuthCookies(response, {
    sessionToken: consumed.sessionToken,
    purchaseToken: consumed.purchaseToken,
    purchaseMaxAgeSeconds: PURCHASE_AUTH_TTL_SECONDS,
    accountMaxAgeSeconds: ACCOUNT_SESSION_TTL_SECONDS,
  });

  response.headers.set(
    "Cache-Control",
    "private, no-cache, no-store, must-revalidate, max-age=0",
  );
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
