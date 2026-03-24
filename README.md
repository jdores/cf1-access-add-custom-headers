# CF1 Access Add Custom Headers

A Cloudflare Worker that adds custom HTTP headers to requests passing through a Cloudflare Access-protected application. Deployed as a route on your domain, it enriches `GET /get` requests with device and location metadata before forwarding to the origin.

## Custom Headers

| Header | Source | Example |
|---|---|---|
| `X-Custom-City` | `request.cf.city` | `Montijo` |
| `X-Custom-Virtual-IP` | Teamnet API (WARP device IPv4) | `100.96.0.5` |
| `X-Custom-Serial-Number` | get-identity device posture | `Z5LPW62W1X` |

All other requests (non-GET, or paths other than `/get`) pass through to the origin unmodified.

If any header cannot be resolved (missing JWT, API error, etc.), it is silently omitted — the request always forwards to the origin.

## Setup

```bash
npm install
```

### Configure `wrangler.toml`

Replace placeholder values with your own:

| Placeholder | Where to find it |
|---|---|
| `<your-account-id>` | Cloudflare dashboard → any zone → **Overview** → **Account ID** (right sidebar). Used for both `account_id` and the `CF_ACCOUNT_ID` var. |
| `<your-custom-domain>` | The domain your Access-protected app is served on (e.g., `app.example.com`). Must be a subdomain of a zone in your Cloudflare account. |
| `<your-zone-name>` | The parent zone of your custom domain (e.g., `example.com`). |

### Secrets

After the first deploy, set these secrets:

```bash
npx wrangler secret put CF_API_TOKEN      # Cloudflare API token (Access + Device read)
npx wrangler secret put USER_EMAIL        # Account email (for teamnet API)
npx wrangler secret put ACCOUNT_KEY       # Global API key (for teamnet API)
```

### Development

```bash
npm run dev        # wrangler dev — local development
npm run deploy     # wrangler deploy — deploy to Cloudflare
```

## How It Works

1. Worker intercepts all requests on the configured route
2. Non-matching requests (not `GET /get`) pass through immediately
3. For `GET /get`:
   - Reads `request.cf.city` for the city header
   - Decodes the `CF_Authorization` JWT cookie to extract `device_id` and `iss`
   - Calls the Teamnet API and get-identity endpoint **in parallel**
   - Appends resolved headers to the request and forwards to origin

## Prerequisites

- Node.js
- A Cloudflare account with the target DNS zone
- A Cloudflare Access application configured for the target domain
- A Cloudflare API token with Access and Device read permissions

## License

MIT
