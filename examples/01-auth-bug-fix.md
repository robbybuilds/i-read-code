# Example 01 — Auth Bug Fix (Before vs After)

## Before (default AI response)

> Great question! Let me think about this. Your auth flow has a few moving pieces: the middleware, the token verification, and the cookie handling. Looking at `src/auth.ts`, the `verifyToken` function (around lines 42-58) seems to be using an older `jsonwebtoken` API, and you'll want to be careful not to modify the cookie parser right above it because sessions depend on that exact format. One approach would be to update the package and rewrite that function. After making the change, you'd want to run the auth tests to confirm nothing breaks. By the way, you might also want to look at your dependency versions overall. Hope this helps! Let me know if you want to dig deeper.

## After (`i-read-code`)

```markdown
# Fix token validation

Edit `src/auth.ts:42`
│ replace `verifyToken` (lines 42-58)
│ because it uses the deprecated `jsonwebtoken` API
│   *(takes about 3 min)*

1. Open `src/auth.ts`
2. Replace lines 42-58 with the snippet below
   │ do **not** touch `parseCookie` above it
   │   *(sessions depend on that exact format)*
3. Run `npm test -- auth.spec.ts`

Separately: 2 other packages are outdated. Want me to check those next?

Next: run `npm test -- auth.spec.ts` and paste the first failing line.
```
