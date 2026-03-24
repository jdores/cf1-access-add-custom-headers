# Product Requirements Document — CF1 Access Add Custom Headers

## 1. Overview

### Problem Statement

A self-hosted application at `httpbin.jdores.xyz` (secured by Cloudflare Access) needs additional context about the connecting user — specifically their city, WARP virtual IP, and device serial number — injected as HTTP headers so the origin can consume them without making its own API calls.

### Proposed Solution

A Cloudflare Worker deployed as a route on `httpbin.jdores.xyz` that intercepts GET requests to `/get`, enriches them with three custom headers derived from `request.cf`, the Access JWT, and Cloudflare API calls, then forwards the request to the origin. All other requests pass through unmodified.

### Target User Persona

The operator of the self-hosted application behind Cloudflare Access who wants device and location metadata available as standard HTTP headers at the origin, without modifying the origin application.

---

## 2. Technical Architecture

### System Diagram

```
┌────────┐     ┌──────────────────┐     ┌──────────────────────────────┐     ┌────────┐
│ Client │────▶│ Cloudflare Access │────▶│ Worker (httpbin.jdores.xyz)  │────▶│ Origin │
│        │     │   (auth gate)     │     │                              │     │        │
└────────┘     └──────────────────┘     │  GET /get only:              │     └────────┘
                                         │  1. Read request.cf.city     │
                                         │  2. Decode JWT → device_id   │
                                         │  3. Parallel API calls:      │
                                         │     ├─ teamnet → virtual IP  │
                                         │     └─ get-identity → serial │
                                         │  4. Add headers, forward     │
                                         │                              │
                                         │  All other requests:         │
                                         │  Pass through unmodified     │
                                         └──────────────────────────────┘
```

### Cloudflare Services Used

| Service | Purpose |
|---|---|
| **Workers** | Route-based worker on existing zone. Single `src/index.ts`, zero runtime dependencies. |
| **Cloudflare Access** | Already configured externally. The worker reads the `CF_Authorization` JWT cookie that Access sets. |
| **Cloudflare API — Teamnet** | `GET /accounts/{account_id}/teamnet/devices/ips?device_ids[0]={device_id}` to resolve WARP virtual IP. Requires `X-Auth-Email` + `X-Auth-Key` authentication. |
| **Cloudflare Access — get-identity** | `GET {iss}/cdn-cgi/access/get-identity` with the `CF_Authorization` cookie to retrieve full user identity including device posture. |

### Data Model

No persistent data storage. All data is transient per-request:

**JWT Payload (decoded from `CF_Authorization` cookie):**

| Field | Type | Used For |
|---|---|---|
| `device_id` | `string` | Input to teamnet API call |
| `iss` | `string` | Base URL for get-identity endpoint |

**Teamnet API Response — `GET /accounts/{account_id}/teamnet/devices/ips`:**

```typescript
interface TeamnetResponse {
  success: boolean;
  result: Array<{
    device_id: string;
    device_ips: {
      ipv4: string;  // e.g. "100.96.0.5"
      ipv6: string;
    };
  }>;
  errors?: Array<{ message: string }>;
}
```

**Get-Identity Response — device posture serial number entry:**

```typescript
// Within the get-identity response, devicePosture is keyed by posture check ID
interface DevicePostureEntry {
  id: string;
  type: string;          // look for "serial_number"
  success: boolean;
  check: {
    value: string;       // e.g. "Z5LPW62W1X"
  };
  rule_name: string;
  // ... other fields
}
```

### API Design

This worker does not expose its own API. It acts as a transparent proxy that enriches headers on a specific path. The three custom headers added to the origin request:

| Header Name | Source | Example Value |
|---|---|---|
| `X-Custom-City` | `request.cf.city` | `Montijo` |
| `X-Custom-Virtual-IP` | Teamnet API → `device_ips.ipv4` | `100.96.0.5` |
| `X-Custom-Serial-Number` | get-identity → `devicePosture[*].type === "serial_number"` → `check.value` | `Z5LPW62W1X` |

### Env Bindings

**Secrets (via `wrangler secret put`):**

| Name | Description |
|---|---|
| `CF_API_TOKEN` | Cloudflare API token with Access and Device read permissions |
| `USER_EMAIL` | Account email for teamnet API (`X-Auth-Email` header) |
| `ACCOUNT_KEY` | Global API key for teamnet API (`X-Auth-Key` header) |

**Vars (in `wrangler.toml`):**

| Name | Description |
|---|---|
| `CF_ACCOUNT_ID` | Cloudflare account ID |

---

## 3. Functional Requirements

### FR-001: Pass-through for non-matching requests — P0

**Description:** Any request that is NOT a `GET` to the `/get` path must be forwarded to the origin unmodified, with no added latency from API calls.

**Acceptance Criteria:**
- `POST /get` → forwarded unmodified
- `GET /headers` → forwarded unmodified
- `GET /get?foo=bar` → treated as matching (path is `/get`, query string ignored)
- `GET /get/` → treated as non-matching (trailing slash)
- No API calls are made for non-matching requests

### FR-002: Add `X-Custom-City` header — P0

**Description:** For matching requests (GET `/get`), read `request.cf.city` and add it as the `X-Custom-City` header on the forwarded request.

**Acceptance Criteria:**
- Header value is the string from `request.cf.city` (e.g., `"Montijo"`)
- If `request.cf` is undefined or `city` is undefined/empty, the header is omitted
- The header is not present on non-matching requests

### FR-003: Add `X-Custom-Virtual-IP` header — P0

**Description:** For matching requests, decode the `CF_Authorization` JWT cookie, extract `device_id` from the payload, call the teamnet API, and add the device's IPv4 virtual IP as the `X-Custom-Virtual-IP` header.

**Acceptance Criteria:**
- JWT is decoded from the `CF_Authorization` cookie (base64url decode of header and payload segments)
- `device_id` is extracted from the JWT payload
- API call: `GET https://api.cloudflare.com/client/v4/accounts/{CF_ACCOUNT_ID}/teamnet/devices/ips?device_ids[0]={device_id}` with `X-Auth-Email: {USER_EMAIL}` and `X-Auth-Key: {ACCOUNT_KEY}` headers
- Header value is `result[matching_device].device_ips.ipv4` (e.g., `"100.96.0.5"`)
- If any step fails (no cookie, no device_id, API error, no matching result), the header is omitted

### FR-004: Add `X-Custom-Serial-Number` header — P0

**Description:** For matching requests, call the get-identity endpoint using the JWT's `iss` claim and the `CF_Authorization` cookie, find the device posture entry with `type === "serial_number"`, and add `check.value` as the `X-Custom-Serial-Number` header.

**Acceptance Criteria:**
- The get-identity URL is `{iss}/cdn-cgi/access/get-identity` where `iss` comes from the JWT payload
- The request includes the header `cookie: CF_Authorization={token}`
- The response's `devicePosture` object is iterated; the entry where `type === "serial_number"` is selected
- Header value is that entry's `check.value` (e.g., `"Z5LPW62W1X"`)
- If any step fails (no iss, API error, no serial_number posture entry, no check.value), the header is omitted

### FR-005: Parallel API calls — P0

**Description:** The teamnet API call (FR-003) and the get-identity call (FR-004) must execute in parallel using `Promise.all()` to minimize added latency.

**Acceptance Criteria:**
- Both fetch calls are initiated before either is awaited
- Total added latency is approximately `max(teamnet_time, get_identity_time)`, not their sum

### FR-006: Graceful degradation — P0

**Description:** If any individual header cannot be resolved, the request must still be forwarded to the origin with whatever headers could be resolved. The worker must never return an error response due to a failed enrichment lookup.

**Acceptance Criteria:**
- If all three lookups fail, the request is forwarded with zero custom headers
- If the JWT cookie is missing entirely (e.g., request not behind Access), the request is forwarded with only `X-Custom-City` (if available)
- Errors from API calls are silently swallowed (logged via `console.error` for Workers Observability, but not surfaced to the client)

### FR-007: Forward original request faithfully — P1

**Description:** The forwarded request must preserve the original method, URL, body, and all original headers. Only the three custom headers are added.

**Acceptance Criteria:**
- Original `Host` header is preserved (or set correctly for the origin)
- Request body (if any on non-GET requests via pass-through) is forwarded as a stream
- No original headers are removed or modified
- The three custom headers are appended (not replacing any existing headers)

---

## 4. Non-Functional Requirements

### Performance

| Metric | Target |
|---|---|
| Added latency on non-matching requests | < 1ms (no API calls) |
| Added latency on matching requests | < 500ms (parallel API calls) |
| Worker CPU time | < 10ms (I/O is async, not counted) |

### Security

- **No secrets in code or config files.** `CF_API_TOKEN`, `USER_EMAIL`, and `ACCOUNT_KEY` are set via `wrangler secret put` and never appear in `wrangler.toml` or source code.
- **JWT is decoded but not validated.** The worker trusts that Cloudflare Access has already validated the JWT before the request reaches the worker. The worker only reads the payload — it does not verify the signature.
- **API credentials scoped minimally.** The `CF_API_TOKEN` should have only Access and Device read permissions. `ACCOUNT_KEY` is the global API key (required by the teamnet endpoint).

### Observability

- **Workers Observability enabled** in `wrangler.toml` (`[observability] enabled = true`).
- **`console.error()`** for all failed API calls and unexpected conditions (e.g., missing JWT fields). These appear in Workers Logs in the Cloudflare dashboard.
- **`console.log()`** for basic request flow on matching requests (e.g., which headers were successfully added). Keep log volume low — one summary line per matching request.

### Rate Limiting / Abuse Prevention

- Not required. Cloudflare Access already gates all requests. Only authenticated users reach the worker.

---

## 5. Implementation Plan

### File / Directory Structure

```
project-root/
├── src/
│   └── index.ts          # Worker entry point — all logic in one file
├── wrangler.toml          # Route, vars, observability
├── package.json           # Dependencies (wrangler only)
├── tsconfig.json          # TypeScript config
├── .gitignore
├── .env.deploy            # Real-to-placeholder mappings (gitignored)
├── LICENSE                # MIT
├── README.md
└── design/
    ├── prd.md             # This file
    ├── rules.md
    ├── prd-creator.md
    ├── initial-idea.md
    ├── changelog.md
    └── change-request.md
```

### Implementation Tasks

**Task 1: Project scaffolding**

- Initialize with `npm init` + `npm install wrangler@latest --save-dev` + `@cloudflare/workers-types`
- Configure `wrangler.toml`:
  - `name = "cf1-access-add-custom-headers"`
  - `main = "src/index.ts"`
  - `compatibility_date = "2026-03-24"`
  - Route: `pattern = "httpbin.jdores.xyz/*"`, `zone_name = "jdores.xyz"`
  - `[vars]` with `CF_ACCOUNT_ID`
  - `[observability]` enabled
- Update `.env.deploy` with account ID, domain, and zone name placeholders
- Create `LICENSE` (MIT)
- Create `.gitignore` (node_modules, dist, .wrangler, .env.*, .dev.vars, .DS_Store)
- **Dependencies:** None

**Task 2: Implement the worker**

- Create `src/index.ts` with:
  - `Env` interface matching secrets and vars
  - `fetch` handler: check method + path → pass-through or enrich
  - `decodeAccessJWT()`: extract and decode `CF_Authorization` cookie
  - `base64urlDecode()`: helper for JWT decoding
  - `fetchVirtualIP()`: teamnet API call → IPv4 string or null
  - `fetchSerialNumber()`: get-identity call → serial number string or null
  - Header injection on the cloned request
  - `console.error` / `console.log` for observability
- **Dependencies:** Task 1

**Task 3: Documentation and changelog**

- Write `README.md` with setup instructions (secrets, deployment)
- Create `design/changelog.md` with initial entry
- **Dependencies:** Task 2

### Tech Stack

| Component | Choice |
|---|---|
| Runtime | Cloudflare Workers |
| Language | TypeScript (compiled by Wrangler) |
| Dependencies | None (zero runtime deps) |
| Dev tooling | Wrangler (latest) |

---

## 6. Edge Cases & Error Handling

| Scenario | Behavior |
|---|---|
| No `CF_Authorization` cookie | Forward request with only `X-Custom-City` (if `request.cf.city` exists). Log: `console.error("No CF_Authorization cookie found")` |
| JWT malformed (not 3 dot-separated parts) | Skip JWT-dependent headers. Log error. Forward request. |
| JWT payload missing `device_id` | Skip `X-Custom-Virtual-IP`. Log error. Forward request with other headers. |
| JWT payload missing `iss` | Skip `X-Custom-Serial-Number`. Log error. Forward request with other headers. |
| Teamnet API returns non-200 or `success: false` | Skip `X-Custom-Virtual-IP`. Log the error message from the API response. |
| Teamnet API returns empty result array or no matching device_id | Skip `X-Custom-Virtual-IP`. Log warning. |
| get-identity returns non-200 | Skip `X-Custom-Serial-Number`. Log HTTP status. |
| get-identity response has no `devicePosture` field | Skip `X-Custom-Serial-Number`. Log warning. |
| get-identity `devicePosture` has no entry with `type === "serial_number"` | Skip `X-Custom-Serial-Number`. Log warning. |
| `request.cf` is undefined | Skip `X-Custom-City`. This is unlikely on Workers but handled defensively. |
| `request.cf.city` is undefined (e.g., IP geolocation unavailable) | Skip `X-Custom-City`. No log needed (this is normal for some IPs). |
| Secrets not configured (`CF_API_TOKEN`, `USER_EMAIL`, `ACCOUNT_KEY` missing) | Skip all API-dependent headers. Log error once. Forward request with only `X-Custom-City`. |
| `fetch()` to API throws (network error, timeout) | Caught by try/catch. Skip affected header. Log error. |
| Request to `/get` with query string (e.g., `/get?foo=bar`) | Matches — path is `/get`. Headers are added. |
| Request to `/get/` (trailing slash) | Does not match — forwarded unmodified. |

---

## 7. Future Considerations

### Deferred Features

| Feature | Reason |
|---|---|
| **Caching API responses** | Not needed for current low-traffic use case. If latency becomes a problem, device virtual IP could be cached in Workers KV keyed by `device_id` with a 5-minute TTL. |
| **Additional custom headers** | The pattern is extensible — new headers can be added by writing a new fetch function and adding it to the `Promise.all()` block. |
| **Configurable path matching** | Currently hardcoded to `GET /get`. Could be made configurable via `wrangler.toml` vars if needed for other paths. |
| **JWT signature validation** | The worker trusts Cloudflare Access to validate the JWT. If the worker were ever deployed outside an Access-protected route, signature validation (using the Access certs endpoint) would be needed. |

### Migration / Scaling Concerns

- **None.** This is a stateless, single-file worker with no storage bindings. It scales automatically via Cloudflare's edge network.
- If the teamnet API or get-identity endpoint rate-limits the worker under high traffic, caching (see above) would be the mitigation.

---

## Manual Setup Required

The following must be done outside of code deployment:

1. **Cloudflare Access application** — must already be configured for `httpbin.jdores.xyz` (confirmed: already exists).
2. **DNS record** — `httpbin.jdores.xyz` must have an existing DNS record pointing to the origin (confirmed: already exists).
3. **Wrangler secrets** — after first deploy, run:
   ```bash
   npx wrangler secret put CF_API_TOKEN
   npx wrangler secret put USER_EMAIL
   npx wrangler secret put ACCOUNT_KEY
   ```
4. **API token permissions** — the `CF_API_TOKEN` must have Access and Device read scopes on the target account.
