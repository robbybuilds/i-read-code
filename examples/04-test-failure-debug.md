# Example 04 — Matter-of-Fact Test Failure

```markdown
# Test failure

`auth.spec.ts:42` failed
│ expected `200`, got `401`
│ cause: missing auth header
│   *(token exists in session, but is **never** attached)*
│ fix: add `Authorization: Bearer ${token}` at `src/client.ts:19`

Do **not** rotate the signing secret
│ because local cookies are still valid for 24 hours.

Next: add the header at `src/client.ts:19` and re-run `npm test -- auth.spec.ts`.
```
