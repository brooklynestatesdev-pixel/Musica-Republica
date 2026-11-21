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

Before extending Tide to music sales, resolve provider eligibility and link reuse. Tide's published Payment Links guidance says standard links accept one payment from one customer, have a £5 minimum, and settle in GBP. Reusable links are a separate Instant Checkout product. Its eligibility list includes marketplaces/platforms collecting third-party payments among unsupported businesses.

**Why:** A working membership payment URL is not evidence that a general artist marketplace checkout is supported or approved.

**How to apply:** Confirm Tide approval for collecting money on artists' behalf, reusable product-specific links, supported amounts/currency, and a payment-verification process before enabling music purchases. Consult the current provider guidance at https://www.tide.co/features/card-payments-links and https://www.tide.co/features/instant-checkout rather than assuming the existing link supports all of these.
