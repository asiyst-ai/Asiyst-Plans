import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  V1_PLAN_CARDS,
  V1_COMPARISON_SECTIONS,
} from "../src/features/catalog/canonical-v1.ts";
import {
  OFFICIAL_PLANS,
  normalizeOfficialPlanSlug,
} from "../src/features/catalog/plans.ts";
import {
  AsiystDodoGateway,
  getDodoConfigurationStatus,
  getPlanForDodoProductId,
} from "../src/lib/payments/dodo.ts";
import {
  computeEffectiveEntitlementsFromSubscription,
  evaluateEntitlementCheck,
} from "../src/features/entitlements/engine.ts";

function signDodo(secret, id, ts, body) {
  const rawSecret = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  return (
    "v1," +
    crypto
      .createHmac("sha256", rawSecret)
      .update(`${id}.${ts}.${body}`)
      .digest("base64")
  );
}

test("1. Canonical v1.0 catalog uses Free, Pulse ($24), Vector ($54), Quantum ($154) with zero Plus leakage", () => {
  assert.deepEqual(
    V1_PLAN_CARDS.map((p) => ({
      slug: p.slug,
      name: p.name,
      priceUsd: p.priceUsd,
    })),
    [
      { slug: "free", name: "Free", priceUsd: 0 },
      { slug: "pulse", name: "Pulse", priceUsd: 24 },
      { slug: "vector", name: "Vector", priceUsd: 54 },
      { slug: "quantum", name: "Quantum", priceUsd: 154 },
    ],
  );
  assert.equal(V1_COMPARISON_SECTIONS.length, 18);
  assert.equal(normalizeOfficialPlanSlug("pulse"), "pulse");
  assert.equal(normalizeOfficialPlanSlug("plus"), null);
});

test("2. OFFICIAL_PLANS limits match canonical v1.0 baseline across all 4 tiers", () => {
  const expected = {
    zero: {
      projects: 1,
      workspaces: 1,
      organizationSeats: 1,
      knowledgeEntries: 25,
      knowledgeFiles: 3,
      crawlPages: 50,
      analyticsHistoryDays: 30,
      priceMinor: 0,
    },
    pulse: {
      projects: 3,
      workspaces: 1,
      organizationSeats: 3,
      knowledgeEntries: 200,
      knowledgeFiles: 25,
      crawlPages: 500,
      analyticsHistoryDays: 180,
      priceMinor: 2400,
    },
    vector: {
      projects: 10,
      workspaces: 3,
      organizationSeats: 10,
      knowledgeEntries: 1000,
      knowledgeFiles: 150,
      crawlPages: 5000,
      analyticsHistoryDays: 365,
      priceMinor: 5400,
    },
    quantum: {
      projects: 50,
      workspaces: 10,
      organizationSeats: 25,
      knowledgeEntries: 5000,
      knowledgeFiles: 1000,
      crawlPages: 50000,
      analyticsHistoryDays: 730,
      priceMinor: 15400,
    },
  };

  for (const [slug, exp] of Object.entries(expected)) {
    const plan = OFFICIAL_PLANS[slug];
    assert.equal(plan.priceMinor, exp.priceMinor, `${slug} priceMinor`);
    assert.equal(plan.limits.projects, exp.projects, `${slug} projects`);
    assert.equal(plan.limits.workspaces, exp.workspaces, `${slug} workspaces`);
    assert.equal(
      plan.limits.organizationSeats,
      exp.organizationSeats,
      `${slug} seats`,
    );
    assert.equal(
      plan.limits.knowledgeEntries,
      exp.knowledgeEntries,
      `${slug} knowledgeEntries`,
    );
    assert.equal(
      plan.limits.knowledgeFiles,
      exp.knowledgeFiles,
      `${slug} knowledgeFiles`,
    );
    assert.equal(plan.limits.crawlPages, exp.crawlPages, `${slug} crawlPages`);
    assert.equal(
      plan.limits.analyticsHistoryDays,
      exp.analyticsHistoryDays,
      `${slug} analyticsHistoryDays`,
    );
  }
});

test("3. Canonical live Dodo product IDs map to pulse/vector/quantum and reject duplicates", () => {
  const prevPulse = process.env.DODO_PRODUCT_ID_PULSE;
  const prevVector = process.env.DODO_PRODUCT_ID_VECTOR;
  const prevQuantum = process.env.DODO_PRODUCT_ID_QUANTUM;
  const prevEnv = process.env.DODO_PAYMENTS_ENVIRONMENT;
  const prevAsiyEnv = process.env.ASIYST_ENVIRONMENT;
  try {
    process.env.ASIYST_ENVIRONMENT = "production";
    process.env.DODO_PAYMENTS_ENVIRONMENT = "live_mode";
    process.env.DODO_PRODUCT_ID_PULSE = "pdt_0NqUx2xV2Xbc57NBzSari";
    process.env.DODO_PRODUCT_ID_VECTOR = "pdt_0NqUxULfDzioKxzLqBBEM";
    process.env.DODO_PRODUCT_ID_QUANTUM = "pdt_0NqUxub2ruDdwbEYYgnb7";

    const cfg = getDodoConfigurationStatus();
    assert.equal(cfg.environment, "live_mode");
    assert.equal(cfg.liveModeGuardError, null);
    assert.equal(cfg.products.pulse.isConfigured, true);
    assert.equal(cfg.products.pulse.productId, "pdt_0NqUx2xV2Xbc57NBzSari");
    assert.equal(cfg.products.vector.isConfigured, true);
    assert.equal(cfg.products.vector.productId, "pdt_0NqUxULfDzioKxzLqBBEM");
    assert.equal(cfg.products.quantum.isConfigured, true);
    assert.equal(cfg.products.quantum.productId, "pdt_0NqUxub2ruDdwbEYYgnb7");
    assert.equal(getPlanForDodoProductId("pdt_0NqUx2xV2Xbc57NBzSari"), "pulse");
    assert.equal(getPlanForDodoProductId("pdt_0NqUxULfDzioKxzLqBBEM"), "vector");
    assert.equal(getPlanForDodoProductId("pdt_0NqUxub2ruDdwbEYYgnb7"), "quantum");
    assert.equal(getPlanForDodoProductId("pdt_invalid_unknown"), null);

    // Duplicate IDs must fail closed
    process.env.DODO_PRODUCT_ID_VECTOR = "pdt_0NqUx2xV2Xbc57NBzSari";
    const dupCfg = getDodoConfigurationStatus();
    assert.equal(dupCfg.products.pulse.isConfigured, false);
    assert.ok(dupCfg.missingVariables.includes("UNIQUE_DODO_PRODUCT_IDS_REQUIRED"));
  } finally {
    if (prevPulse !== undefined) process.env.DODO_PRODUCT_ID_PULSE = prevPulse;
    else delete process.env.DODO_PRODUCT_ID_PULSE;
    if (prevVector !== undefined) process.env.DODO_PRODUCT_ID_VECTOR = prevVector;
    else delete process.env.DODO_PRODUCT_ID_VECTOR;
    if (prevQuantum !== undefined) process.env.DODO_PRODUCT_ID_QUANTUM = prevQuantum;
    else delete process.env.DODO_PRODUCT_ID_QUANTUM;
    if (prevEnv !== undefined) process.env.DODO_PAYMENTS_ENVIRONMENT = prevEnv;
    else delete process.env.DODO_PAYMENTS_ENVIRONMENT;
    if (prevAsiyEnv !== undefined) process.env.ASIYST_ENVIRONMENT = prevAsiyEnv;
    else delete process.env.ASIYST_ENVIRONMENT;
  }
});

test("3b. Production live_mode fail-closed guard rejects test_mode, test_ keys, and test.dodopayments.com", async () => {
  const saved = {
    ASIYST_ENVIRONMENT: process.env.ASIYST_ENVIRONMENT,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    DODO_PAYMENTS_ENVIRONMENT: process.env.DODO_PAYMENTS_ENVIRONMENT,
    DODO_PAYMENTS_API_KEY: process.env.DODO_PAYMENTS_API_KEY,
    DODO_PAYMENTS_WEBHOOK_SECRET: process.env.DODO_PAYMENTS_WEBHOOK_SECRET,
    DODO_PAYMENTS_BASE_URL: process.env.DODO_PAYMENTS_BASE_URL,
    DODO_PRODUCT_ID_PULSE: process.env.DODO_PRODUCT_ID_PULSE,
    DODO_PRODUCT_ID_VECTOR: process.env.DODO_PRODUCT_ID_VECTOR,
    DODO_PRODUCT_ID_QUANTUM: process.env.DODO_PRODUCT_ID_QUANTUM,
  };
  try {
    process.env.ASIYST_ENVIRONMENT = "production";
    process.env.NEXT_PUBLIC_APP_URL = "https://plan.asiyst.com";
    process.env.DODO_PRODUCT_ID_PULSE = "pdt_0NqUx2xV2Xbc57NBzSari";
    process.env.DODO_PRODUCT_ID_VECTOR = "pdt_0NqUxULfDzioKxzLqBBEM";
    process.env.DODO_PRODUCT_ID_QUANTUM = "pdt_0NqUxub2ruDdwbEYYgnb7";
    process.env.DODO_PAYMENTS_WEBHOOK_SECRET = "whsec_live_dummy";
    process.env.DODO_PAYMENTS_API_KEY = "live_dummy_key";

    // Unset DODO_PAYMENTS_ENVIRONMENT in production defaults to live_mode (never test_mode)
    delete process.env.DODO_PAYMENTS_ENVIRONMENT;
    const defaultProd = getDodoConfigurationStatus();
    assert.equal(defaultProd.environment, "live_mode");
    assert.equal(defaultProd.liveModeGuardError, null);

    // Explicit test_mode in production MUST fail closed
    process.env.DODO_PAYMENTS_ENVIRONMENT = "test_mode";
    const blockedTestMode = getDodoConfigurationStatus();
    assert.ok(blockedTestMode.liveModeGuardError);
    assert.ok(blockedTestMode.missingVariables.includes("DODO_LIVE_MODE_REQUIRED"));
    assert.equal(blockedTestMode.products.pulse.isConfigured, false);
    assert.equal(blockedTestMode.isFullyConfigured, false);

    // Gateway checkout MUST fail closed without making network call
    const gw = new AsiystDodoGateway();
    const res = await gw.createSubscriptionCheckout({
      organizationId: "org_1",
      subscriptionId: "sub_1",
      orderId: "ord_1",
      planSlug: "pulse",
      productId: "pdt_0NqUx2xV2Xbc57NBzSari",
      expectedPriceMinor: 2400,
      userId: "u_1",
      userEmail: "test@example.com",
      successUrl: "https://plan.asiyst.com/checkout?mode=return",
      cancelUrl: "https://plan.asiyst.com/checkout",
    });
    assert.equal(res.ok, false);
    assert.equal(res.errorCode, "DODO_LIVE_MODE_REQUIRED");

    // test_ API key in production MUST fail closed
    process.env.DODO_PAYMENTS_ENVIRONMENT = "live_mode";
    process.env.DODO_PAYMENTS_API_KEY = "test_forbidden_key";
    assert.ok(getDodoConfigurationStatus().liveModeGuardError);

    // test.dodopayments.com base URL in production MUST fail closed
    process.env.DODO_PAYMENTS_API_KEY = "live_dummy_key";
    process.env.DODO_PAYMENTS_BASE_URL = "https://test.dodopayments.com";
    assert.ok(getDodoConfigurationStatus().liveModeGuardError);
    delete process.env.DODO_PAYMENTS_BASE_URL;

    // Isolated staging environment allows test_mode cleanly
    process.env.ASIYST_ENVIRONMENT = "staging";
    process.env.NEXT_PUBLIC_APP_URL = "https://asiyst-plans-staging.workers.dev";
    process.env.DODO_PAYMENTS_ENVIRONMENT = "test_mode";
    const stagingCfg = getDodoConfigurationStatus();
    assert.equal(stagingCfg.environment, "test_mode");
    assert.equal(stagingCfg.liveModeGuardError, null);
    assert.equal(stagingCfg.products.pulse.isConfigured, true);
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v !== undefined) process.env[k] = v;
      else delete process.env[k];
    }
  }
});

test("4. Regression D3.1 & D3.6: Unrecognized product_id fails closed despite metadata.plan_id, and multi-byte UTF-8 sig does not throw", () => {
  const prevSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  const prevPulse = process.env.DODO_PRODUCT_ID_PULSE;
  const prevVector = process.env.DODO_PRODUCT_ID_VECTOR;
  const prevQuantum = process.env.DODO_PRODUCT_ID_QUANTUM;
  const secret =
    "whsec_" + Buffer.from("asiyst_test_webhook_secret_32bytes").toString("base64");
  try {
    process.env.DODO_PAYMENTS_WEBHOOK_SECRET = secret;
    process.env.DODO_PRODUCT_ID_PULSE = "pdt_0NqUx2xV2Xbc57NBzSari";
    process.env.DODO_PRODUCT_ID_VECTOR = "pdt_test_vector";
    process.env.DODO_PRODUCT_ID_QUANTUM = "pdt_test_quantum";

    const gw = new AsiystDodoGateway();
    const ts = String(Math.floor(Date.now() / 1000));
    const payload = JSON.stringify({
      type: "subscription.active",
      data: {
        subscription_id: "sub_999",
        product_id: "pdt_unknown_forged_product",
        metadata: { organization_id: "org_1", plan_id: "quantum" },
      },
    });
    const sig = signDodo(secret, "msg_forged", ts, payload);
    const verified = gw.verifyWebhookSignature(payload, {
      webhookId: "msg_forged",
      webhookTimestamp: ts,
      webhookSignature: sig,
    });
    assert.equal(verified.valid, true);
    if (verified.valid) {
      // Must be null (NOT "quantum" from metadata!) so webhook route rejects it
      assert.equal(verified.event.planSlug, null);
    }

    // Multi-byte UTF-8 signature with identical UTF-16 length must NOT throw RangeError
    const expectedB64Len = sig.slice(3).length;
    const multiByteSig = "v1," + "🚀".repeat(Math.floor(expectedB64Len / 2));
    const badRes = gw.verifyWebhookSignature(payload, {
      webhookId: "msg_forged",
      webhookTimestamp: ts,
      webhookSignature: multiByteSig,
    });
    assert.equal(badRes.valid, false);
  } finally {
    if (prevSecret !== undefined) process.env.DODO_PAYMENTS_WEBHOOK_SECRET = prevSecret;
    else delete process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
    if (prevPulse !== undefined) process.env.DODO_PRODUCT_ID_PULSE = prevPulse;
    else delete process.env.DODO_PRODUCT_ID_PULSE;
    if (prevVector !== undefined) process.env.DODO_PRODUCT_ID_VECTOR = prevVector;
    else delete process.env.DODO_PRODUCT_ID_VECTOR;
    if (prevQuantum !== undefined) process.env.DODO_PRODUCT_ID_QUANTUM = prevQuantum;
    else delete process.env.DODO_PRODUCT_ID_QUANTUM;
  }
});

test("5. Entitlement engine enforces quotas & expired paid subscriptions fail closed to Free", () => {
  const futureEnd = new Date(Date.now() + 86_400_000 * 10).toISOString();
  const pastEnd = new Date(Date.now() - 86_400_000 * 2).toISOString();

  const activePulse = computeEffectiveEntitlementsFromSubscription("org_test", {
    id: "sub_pulse",
    organization_id: "org_test",
    plan: "pulse",
    status: "active",
    billing_provider: "dodo",
    dodo_subscription_id: "sub_dodo_1",
    dodo_product_id: "pdt_0NqUx2xV2Xbc57NBzSari",
    current_period_start: new Date().toISOString(),
    current_period_end: futureEnd,
    cancel_at_period_end: false,
    scheduled_plan: null,
    scheduled_change_effective_at: null,
    billing_recovery_deadline: null,
    price_minor: 2400,
    currency: "USD",
    updated_at: new Date().toISOString(),
  });
  assert.equal(activePulse.plan, "pulse");
  assert.equal(activePulse.quotas.projects.limit, 3);
  assert.equal(activePulse.quotas.organization_seats.limit, 3);
  assert.equal(activePulse.quotas.knowledge_entries.limit, 200);
  assert.equal(activePulse.quotas.knowledge_files.limit, 25);

  // Exceeding Pulse project limit (3) returns 429 QUOTA_EXHAUSTED
  const projectCheck = evaluateEntitlementCheck(activePulse, {
    featureKey: "projects",
    currentUsage: 3,
    requestedAmount: 1,
  });
  assert.equal(projectCheck.allowed, false);
  assert.equal(projectCheck.code, "QUOTA_EXHAUSTED");

  // Expired Quantum subscription MUST fail closed to Free ("zero")
  const expiredQuantum = computeEffectiveEntitlementsFromSubscription("org_test", {
    id: "sub_exp",
    organization_id: "org_test",
    plan: "quantum",
    status: "active",
    billing_provider: "dodo",
    dodo_subscription_id: "sub_dodo_2",
    dodo_product_id: "pdt_quantum",
    current_period_start: pastEnd,
    current_period_end: pastEnd,
    cancel_at_period_end: false,
    scheduled_plan: null,
    scheduled_change_effective_at: null,
    billing_recovery_deadline: null,
    price_minor: 15400,
    currency: "USD",
    updated_at: new Date().toISOString(),
  });
  assert.equal(expiredQuantum.plan, "zero");
  assert.equal(expiredQuantum.isPaidActive, false);
  assert.equal(expiredQuantum.quotas.projects.limit, 1);
});

test("6. wrangler.jsonc production vars contain live_mode + canonical product IDs and zero secret keys", async () => {
  const fs = await import("node:fs");
  const raw = fs.readFileSync(new URL("../wrangler.jsonc", import.meta.url), "utf8");
  const cfg = JSON.parse(raw);
  const vars = cfg.vars || {};

  assert.equal(vars.ASIYST_ENVIRONMENT, "production");
  assert.equal(vars.NEXT_PUBLIC_ASIYST_ENVIRONMENT, "production");
  assert.equal(vars.NEXT_PUBLIC_APP_URL, "https://plan.asiyst.com");
  assert.equal(vars.NEXT_PUBLIC_MAIN_APP_URL, "https://asiyst.com");
  assert.equal(vars.DODO_PAYMENTS_ENVIRONMENT, "live_mode");
  assert.equal(vars.DODO_PRODUCT_ID_PULSE, "pdt_0NqUx2xV2Xbc57NBzSari");
  assert.equal(vars.DODO_PRODUCT_ID_VECTOR, "pdt_0NqUxULfDzioKxzLqBBEM");
  assert.equal(vars.DODO_PRODUCT_ID_QUANTUM, "pdt_0NqUxub2ruDdwbEYYgnb7");

  // Ensure no secrets are stored in non-secret wrangler vars
  for (const forbidden of [
    "DODO_PAYMENTS_API_KEY",
    "DODO_PAYMENTS_WEBHOOK_SECRET",
    "SUPABASE_SERVICE_ROLE_KEY",
    "ASIYST_INTERNAL_SECRET",
    "CRON_SECRET",
    "RESEND_API_KEY",
  ]) {
    assert.equal(vars[forbidden], undefined, `${forbidden} must be a Cloudflare secret, not a plain var`);
  }
});
