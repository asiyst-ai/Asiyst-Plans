import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { AsiystDodoGateway, getDodoConfigurationStatus } from "../src/lib/payments/dodo.ts";
import { POST as plansWebhookPost } from "../src/app/api/webhooks/dodo/route.ts";

function sign(secret, id, ts, body) {
  const rawSecret = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  return "v1," + crypto.createHmac("sha256", rawSecret).update(`${id}.${ts}.${body}`).digest("base64");
}

test("1. Pulse fails safely (unpurchasable) when DODO_PRODUCT_ID_PULSE is unset", () => {
  const prevPulse = process.env.DODO_PRODUCT_ID_PULSE;
  const prevVector = process.env.DODO_PRODUCT_ID_VECTOR;
  const prevQuantum = process.env.DODO_PRODUCT_ID_QUANTUM;
  try {
    delete process.env.DODO_PRODUCT_ID_PULSE;
    process.env.DODO_PRODUCT_ID_VECTOR = "prod_test_vector";
    process.env.DODO_PRODUCT_ID_QUANTUM = "prod_test_quantum";

    const cfg = getDodoConfigurationStatus();
    assert.equal(cfg.products.pulse.isConfigured, false);
    assert.equal(cfg.products.pulse.productId, null);
    assert.ok(cfg.missingVariables.includes("DODO_PRODUCT_ID_PULSE"));

    process.env.DODO_PRODUCT_ID_PULSE = "pdt_0NqUx2xV2Xbc57NBzSari";
    const cfgReady = getDodoConfigurationStatus();
    assert.equal(cfgReady.products.pulse.isConfigured, true);
    assert.equal(cfgReady.products.pulse.productId, "pdt_0NqUx2xV2Xbc57NBzSari");
  } finally {
    if (prevPulse !== undefined) process.env.DODO_PRODUCT_ID_PULSE = prevPulse;
    else delete process.env.DODO_PRODUCT_ID_PULSE;
    if (prevVector !== undefined) process.env.DODO_PRODUCT_ID_VECTOR = prevVector;
    else delete process.env.DODO_PRODUCT_ID_VECTOR;
    if (prevQuantum !== undefined) process.env.DODO_PRODUCT_ID_QUANTUM = prevQuantum;
    else delete process.env.DODO_PRODUCT_ID_QUANTUM;
  }
});

test("2. Dodo HMAC verification accepts valid sig and rejects invalid sig, tampered body & stale replay", () => {
  const prevSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  const secret = "whsec_" + Buffer.from("asiyst_ephemeral_test_secret_32b").toString("base64");
  try {
    process.env.DODO_PAYMENTS_WEBHOOK_SECRET = secret;
    const gw = new AsiystDodoGateway();
    const ts = String(Math.floor(Date.now() / 1000));
    const payload = JSON.stringify({
      type: "subscription.active",
      data: { subscription_id: "sub_123", product_id: "prod_test_vector", metadata: { organization_id: "org_123" } },
    });
    const validSig = sign(secret, "msg_001", ts, payload);

    assert.equal(gw.verifyWebhookSignature(payload, { webhookId: "msg_001", webhookTimestamp: ts, webhookSignature: validSig }).valid, true);
    assert.equal(gw.verifyWebhookSignature(payload, { webhookId: "msg_001", webhookTimestamp: ts, webhookSignature: "v1,bad==" }).valid, false);
    assert.equal(gw.verifyWebhookSignature(payload.replace("org_123", "org_evil"), { webhookId: "msg_001", webhookTimestamp: ts, webhookSignature: validSig }).valid, false);

    const oldTs = String(Math.floor(Date.now() / 1000) - 3600);
    assert.equal(gw.verifyWebhookSignature(payload, { webhookId: "msg_001", webhookTimestamp: oldTs, webhookSignature: sign(secret, "msg_001", oldTs, payload) }).valid, false);
  } finally {
    if (prevSecret !== undefined) process.env.DODO_PAYMENTS_WEBHOOK_SECRET = prevSecret;
    else delete process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  }
});

test("3. Wallet event sent to Plans webhook is ignored cleanly (and duplicate delivery is idempotent)", async () => {
  const prevSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  const secret = "whsec_" + Buffer.from("asiyst_ephemeral_test_secret_32b").toString("base64");
  const ts = String(Math.floor(Date.now() / 1000));
  try {
    process.env.DODO_PAYMENTS_WEBHOOK_SECRET = secret;
    const walletBody = JSON.stringify({
      type: "payment.succeeded",
      data: {
        payment_id: "pay_wallet_999",
        total_amount: 1000,
        currency: "USD",
        metadata: { type: "wallet_deposit", payment_id: "pay_wallet_999" },
      },
    });
    const walletSig = sign(secret, "msg_wallet_999", ts, walletBody);

    for (let i = 0; i < 2; i++) {
      const req = new NextRequest("http://localhost:3001/api/webhooks/dodo", {
        method: "POST",
        headers: {
          "webhook-id": "msg_wallet_999",
          "webhook-timestamp": ts,
          "webhook-signature": walletSig,
        },
        body: walletBody,
      });
      const res = await plansWebhookPost(req);
      assert.equal(res.status, 200);
      const json = await res.json();
      assert.equal(json.ignored, true);
      assert.equal(json.reason, "wallet_event_owned_by_asiyst_web");
    }
  } finally {
    if (prevSecret !== undefined) process.env.DODO_PAYMENTS_WEBHOOK_SECRET = prevSecret;
    else delete process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
  }
});
