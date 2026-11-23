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

Regular artist registration and dashboard access are free. The £25 payment is for an optional Founding Artist upgrade, not ordinary artist access.

**Why:** On 2026-11-23 the user explicitly confirmed “Free dashboard, paid founder upgrade,” superseding the earlier requirement to block all unpaid artists.

**How to apply:** Preserve artist authentication and ownership checks, but do not require payment for ordinary artist pages, uploads or management. Require verified payment only for the optional Founding Artist upgrade; never use a role or existing founder badge as proof of payment. Preserve past payment evidence and all accounts/music. Do not configure recurring billing without confirming the payment frequency. Tide payment confirmation remains manual unless a supported, trusted provider confirmation mechanism is connected.
