---
name: Payment provider direction
description: User direction on the payment provider for Musica Republica.
---

Musica Republica is no longer using Stripe. No part of the website may allow payment through Stripe; remove all active connections rather than merely adding another provider alongside it.

**Why:** The user explicitly stated, “we are not using Stripe again,” and then required that no place on the website allow payment to Stripe.

**How to apply:** Do not restore Stripe based on legacy code, historical records or saved credentials. Confirm the replacement provider before enabling any new payment flow.
