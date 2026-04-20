# Error Solutions Memory

Use this file as the fast path for repeated failures.

## Entry Template

```md
## ERR-YYYYMMDD-01
- Signature: <short stable error signature>
- Context: <when it appears>
- Root cause: <actual cause>
- Fix:
  1) <step one>
  2) <step two>
- Verify: `<command or observable check>`
- Reuse count: x1
- Last verified: YYYY-MM-DD
```

---

## ERR-EXAMPLE-001
- Signature: Angular build fails with "Cannot find module '@angular/...'".
- Context: Fresh clone after dependency cleanup.
- Root cause: Dependencies not installed or lockfile drift.
- Fix:
  1) Run `npm ci`.
  2) If lockfile mismatch persists, run `npm install` and commit lockfile update.
- Verify: `npm run build` completes with exit code 0.
- Reuse count: x1
- Last verified: 2026-04-21
