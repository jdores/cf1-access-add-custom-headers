# Changelog

## 2026-03-24 — Initial implementation (CR-001)

**Description:** Implemented the full PRD — project scaffolding and worker code.

**Files created:**
- `package.json` — npm project with wrangler dev dependency
- `tsconfig.json` — TypeScript config targeting ES2022 with Workers types
- `wrangler.toml` — Worker config with route on `httpbin.jdores.xyz`, `CF_ACCOUNT_ID` var, observability enabled
- `.env.deploy` — Real-to-placeholder mappings for account ID, domain, and zone name
- `.gitignore` — Standard Workers project ignores (node_modules, dist, .wrangler, .env.*)
- `LICENSE` — MIT license
- `src/index.ts` — Worker entry point implementing all functional requirements:
  - FR-001: Pass-through for non-GET or non-`/get` requests
  - FR-002: `X-Custom-City` from `request.cf.city`
  - FR-003: `X-Custom-Virtual-IP` from teamnet API (IPv4)
  - FR-004: `X-Custom-Serial-Number` from get-identity device posture
  - FR-005: Parallel API calls via `Promise.all()`
  - FR-006: Graceful degradation — omit headers on failure, always forward
  - FR-007: Faithful request forwarding with original URL/method/body
- `README.md` — Setup instructions, secrets, development commands

**Rationale:** CR-001 — Implement PRD (initial implementation)
