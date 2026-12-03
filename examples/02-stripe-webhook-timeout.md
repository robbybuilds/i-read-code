# Example 02 — Stripe Webhook Timeout

## Before (default AI response)

> Your checkout webhook is failing because Stripe retries unacknowledged events after 5 seconds, and your handler waits for the PDF invoice to render before sending a 200 status (which usually takes 9 to 12 seconds under load). Do not increase the Stripe timeout because Stripe will never wait longer than 20 seconds anyway. Instead, return 200 immediately after verifying the signature, and push the invoice job to the background queue so duplicates never trigger double emails.

## After (`i-read-code`)

```markdown
# Fix Stripe webhook retries

Return `200` right after verifying the Stripe signature in `api/webhook.ts:28`
│ because your handler currently waits 9-12 seconds for PDF rendering
│ and Stripe retries unacknowledged events after 5 seconds.

Do **not** raise the webhook timeout
│ because Stripe will **never** wait longer than 20 seconds anyway.

1. Verify `stripe-signature` at `api/webhook.ts:28`
2. Enqueue `generateInvoice(event.id)` in the background worker
   │ dedupe by `event.id` so retries **never** send double emails
3. Return `res.status(200).json({ received: true })`
   *(about 10 min total)*

Next: run `stripe trigger checkout.session.completed` and confirm `200` returns under 200ms.
```
