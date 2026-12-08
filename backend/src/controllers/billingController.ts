import crypto from "crypto";
import { Request, Response } from "express";
import { AuthRequest } from "../models/auth.types";
import Payment from "../models/Payment";
import User from "../models/User";

/**
 * Prices in rupees per month. They mirror frontend/src/constants.js, but the
 * server is the source of truth: the browser only sends a plan id and cycle.
 */
const PRICES = {
  starter: { monthly: 499, yearly: 399 },
  pro: { monthly: 1499, yearly: 1199 },
  business: { monthly: 3999, yearly: 3199 },
} as const;
type PaidPlan = keyof typeof PRICES;
type Cycle = "monthly" | "yearly";

const KEY_ID = process.env.RAZORPAY_KEY_ID || "";
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || "";
const WEBHOOK_SECRET = (process.env.RAZORPAY_WEBHOOK_SECRET || "").replace(/^"|"$/g, "");
const CURRENCY = (process.env.RAZORPAY_CURRENCIES || "INR").split(",")[0].trim() || "INR";

const isPlan = (p: unknown): p is PaidPlan => typeof p === "string" && p in PRICES;
const isCycle = (c: unknown): c is Cycle => c === "monthly" || c === "yearly";

/** Total charged now, in paise. Yearly is billed once for 12 months. */
const amountFor = (plan: PaidPlan, cycle: Cycle) =>
  (cycle === "yearly" ? PRICES[plan].yearly * 12 : PRICES[plan].monthly) * 100;

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

async function activate(orderId: string, paymentId: string) {
  const payment = await Payment.findOne({ orderId });
  if (!payment) return null;
  if (payment.status !== "paid") {
    payment.status = "paid";
    payment.paymentId = paymentId;
    await payment.save();
    const renews = new Date();
    renews.setMonth(renews.getMonth() + (payment.cycle === "yearly" ? 12 : 1));
    await User.findByIdAndUpdate(payment.user, {
      plan: payment.plan,
      planCycle: payment.cycle,
      planRenewsAt: renews,
    });
  }
  return payment;
}

/** GET /api/billing/config: the public key the Checkout widget needs. */
export function billingConfig(_req: Request, res: Response) {
  return res.json({ enabled: Boolean(KEY_ID && KEY_SECRET), keyId: KEY_ID, currency: CURRENCY, prices: PRICES });
}

/** POST /api/billing/order { plan, cycle } -> a Razorpay order for Checkout. */
export async function createOrder(req: AuthRequest, res: Response) {
  const { plan, cycle } = req.body ?? {};
  if (!isPlan(plan) || !isCycle(cycle)) {
    return res.status(400).json({ message: "Choose starter, pro or business, billed monthly or yearly." });
  }
  if (!KEY_ID || !KEY_SECRET) {
    return res.status(503).json({ message: "Payments are not configured on the server." });
  }

  const amount = amountFor(plan, cycle);
  const rp = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${KEY_ID}:${KEY_SECRET}`).toString("base64")}`,
    },
    body: JSON.stringify({
      amount,
      currency: CURRENCY,
      receipt: `dp_${Date.now().toString(36)}`,
      notes: { userId: String(req.userId), plan, cycle },
    }),
  });
  const order: any = await rp.json().catch(() => ({}));
  if (!rp.ok || !order.id) {
    console.error("Razorpay order failed:", order?.error ?? rp.status);
    return res.status(502).json({ message: order?.error?.description || "Could not start the payment." });
  }

  await Payment.create({ user: req.userId, orderId: order.id, plan, cycle, amount, currency: CURRENCY });
  return res.json({ orderId: order.id, amount, currency: CURRENCY, keyId: KEY_ID, plan, cycle });
}

/** POST /api/billing/verify: checks Checkout's signature, then upgrades the user. */
export async function verifyPayment(req: AuthRequest, res: Response) {
  const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body ?? {};
  if (![orderId, paymentId, signature].every((v) => typeof v === "string" && v)) {
    return res.status(400).json({ message: "Missing payment details." });
  }
  const expected = crypto.createHmac("sha256", KEY_SECRET).update(`${orderId}|${paymentId}`).digest("hex");
  if (!safeEqual(expected, signature)) {
    await Payment.updateOne({ orderId, user: req.userId }, { status: "failed" });
    return res.status(400).json({ message: "Payment signature did not match." });
  }

  const owned = await Payment.findOne({ orderId, user: req.userId });
  if (!owned) return res.status(404).json({ message: "Order not found." });
  await activate(orderId, paymentId);
  const user = await User.findById(req.userId).select("-__v");
  return res.json({ ok: true, user });
}

/**
 * POST /api/billing/webhook: Razorpay's server-to-server confirmation, so a
 * payment still counts if the browser closes before /verify. Needs the raw body.
 */
export async function webhook(req: Request, res: Response) {
  const signature = req.header("x-razorpay-signature") || "";
  const raw = req.body as Buffer;
  if (!WEBHOOK_SECRET || !Buffer.isBuffer(raw)) return res.status(400).end();
  const expected = crypto.createHmac("sha256", WEBHOOK_SECRET).update(raw).digest("hex");
  if (!safeEqual(expected, signature)) return res.status(400).end();

  try {
    const event = JSON.parse(raw.toString("utf8"));
    const entity = event?.payload?.payment?.entity;
    if ((event.event === "payment.captured" || event.event === "order.paid") && entity?.order_id) {
      await activate(entity.order_id, entity.id);
    } else if (event.event === "payment.failed" && entity?.order_id) {
      await Payment.updateOne({ orderId: entity.order_id, status: "created" }, { status: "failed" });
    }
  } catch (err) {
    console.error("Razorpay webhook error:", err);
  }
  return res.json({ ok: true });
}
