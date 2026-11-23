---
name: Payment provider direction
description: User direction on the payment provider for Musica Republica.
---

Musica Republica is no longer using Stripe. No part of the website may allow payment through Stripe; remove all active connections rather than merely adding another provider alongside it.

**Why:** The user explicitly stated, “we are not using Stripe again,” and then required that no place on the website allow payment to Stripe.

**How to apply:** Do not restore Stripe based on legacy code, historical records or saved credentials.

The replacement is a user-supplied Tide hosted payment link. Artists should be redirected to that link when they choose to pay.

**Why:** The user supplied a Tide link and confirmed this is what they are using for payments.

**How to apply:** Use the supplied hosted-payment destination rather than reconnecting Stripe. Check that the link is usable before enabling payment buttons. A redirect alone must not be treated as proof of payment.

The user confirmed that Tide approved collecting music-sale payments for their artists.

**Why:** When asked whether Tide approved this marketplace use, the user answered, “Yes, Tide approved this.”

**How to apply:** Accept this stated approval; do not repeatedly ask the same eligibility question.

Before extending Tide to music sales, resolve link reuse, amounts, currency and verification. Tide's published Payment Links guidance says standard links accept one payment from one customer, have a £5 minimum, and settle in GBP. Reusable links are a separate Instant Checkout product. General eligibility guidance lists marketplaces/platforms among unsupported businesses, although the user states Tide approved their use.

**Why:** A working membership payment URL is not evidence that a general artist marketplace checkout is supported or approved.

**How to apply:** Obtain reusable product-specific links and establish supported amounts/currency and a payment-verification process before enabling music purchases. Consult the current provider guidance at https://www.tide.co/features/card-payments-links and https://www.tide.co/features/instant-checkout rather than assuming the existing link supports all of these.

Use eligible GBP pricing for Tide music sales, not flexible USD checkout.

**Why:** After the £5 minimum and GBP-only limitation were explained, the user chose “Tide with eligible GBP prices.”

**How to apply:** New tracks and explicitly repriced tracks must use eligible GBP amounts. Preserve historical USD amounts and earnings; do not merely relabel them as GBP or silently exchange currencies. A track needs its own price-matched, reusable Tide checkout, and manual verification before fulfillment; the membership link must never be used as a generic variable-price checkout.

The requested membership model is a seven-day free trial followed by a €10 EUR monthly subscription for normal artists, and a separate one-time £25 GBP Founding Artist membership with no founder renewal fee. Artists should earn approved referral commissions and be able to apply eligible earnings to subscriptions.

**Why:** The user's later subscription brief on 2026-11-23 superseded the earlier “Free dashboard, paid founder upgrade” direction. The user then explicitly set the monthly price to “10 euros” and confirmed referral revenue. The founder fee remains one-time.

**How to apply:** Use real trial dates and prevent repeat trial resets. €10 is not £10: do not silently convert currencies or charge the monthly fee through the £25 founder link. Tide's current UK checkout is GBP-only, so EUR cash billing needs an approved compatible payment setup before activation. Do not introduce an annual plan, automatically charge anyone, or change existing artists' billing/access without an approved migration and subscription terms. Preserve accounts, music, referrals, earnings and founder evidence. Keep Tide verification manual unless a supported authenticated mechanism is connected; automatic recurring charges require appropriate consent and an approved provider mechanism.

Paying early must preserve all remaining free-trial time, including when paying entirely with referral credits.

**Why:** “Seven-day trial, then €10 monthly” promises the whole trial in addition to the first paid calendar month; early payment is not consent to forfeit free days.

**How to apply:** Schedule the paid period after the remaining trial and any prepaid period. Keep trial countdown/access visible until its end, then transition continuously to paid coverage. A scheduled paid period is not the same as one covering today's date.

The user approved making referral commissions spendable and clarified that the rates had already been supplied: Level 1 £15, Level 2 £5, Level 3 £2, all GBP, tied to a verified paid Founding Artist membership.

**Why:** The earlier Founding Artist referral brief explicitly lists these three amounts and requires successful payment before commission eligibility. After approving spendable earnings, the user said to check the previously provided rules rather than ask for the amounts again. The older £30/Stripe payment instructions were superseded by £25 once through Tide; do not restore them.

**How to apply:** Reuse the supplied GBP amounts and verified paid-founder trigger without asking for those again. This is a one-time reward for a one-time founder payment, not an approved £22 reward on every €10 normal monthly renewal. Record commissions/notifications after verified payment, not trial registration. Availability/refund/accounting terms are separate from the known rates; use only the explicitly approved quoted conversion below. Preserve historical records and verify each qualifying payment rather than treating an old pending row as proof. Cash payouts remain separate and unapproved; do not fabricate provider transactions for credit-funded renewals.

The user explicitly approved GBP-to-EUR internal-credit conversion, with the exchange rate shown before the artist confirms.

**Why:** In response to the focused currency question, the user selected “Approve GBP-to-EUR credit conversion.”

**How to apply:** Implement explicit quoted conversion so approved GBP referral credit can fund the €10 EUR membership. Preserve both currency movements and the confirmed rate rather than relabelling balances. This approval is for internal credits, not bank transfers, cash withdrawals or multi-currency Tide checkout.
