// CF1 Access Add Custom Headers — Cloudflare Worker
// Adds X-Custom-City, X-Custom-Virtual-IP, and X-Custom-Serial-Number
// headers to GET /get requests before forwarding to origin.

interface Env {
  CF_API_TOKEN: string;   // wrangler secret
  USER_EMAIL: string;     // wrangler secret — for teamnet API
  ACCOUNT_KEY: string;    // wrangler secret — for teamnet API
  CF_ACCOUNT_ID: string;  // wrangler var
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // FR-001: Only enrich GET requests to /get (no trailing slash)
    if (request.method !== "GET" || url.pathname !== "/get") {
      return fetch(request);
    }

    // --- Matching request: enrich with custom headers ---

    // FR-002: X-Custom-City from request.cf
    const cf = request.cf as Record<string, unknown> | undefined;
    const city = cf?.city as string | undefined;

    // Decode JWT for device_id and iss (used by FR-003 and FR-004)
    const jwt = decodeAccessJWT(request.headers.get("cookie"));

    // FR-005: Run teamnet and get-identity calls in parallel
    const [virtualIP, serialNumber] = await Promise.all([
      fetchVirtualIP(env, jwt),
      fetchSerialNumber(jwt, request.headers.get("cookie")),
    ]);

    // Build new request with custom headers appended
    const newHeaders = new Headers(request.headers);

    if (city) {
      newHeaders.set("X-Custom-City", city);
    }
    if (virtualIP) {
      newHeaders.set("X-Custom-Virtual-IP", virtualIP);
    }
    if (serialNumber) {
      newHeaders.set("X-Custom-Serial-Number", serialNumber);
    }

    // Log summary for observability
    const added = [
      city ? "City" : null,
      virtualIP ? "VirtualIP" : null,
      serialNumber ? "SerialNumber" : null,
    ].filter(Boolean);
    console.log(`GET /get — added headers: [${added.join(", ")}]`);

    // FR-007: Forward with original URL and method, only headers changed
    const enrichedRequest = new Request(request.url, {
      method: request.method,
      headers: newHeaders,
      body: request.body,
      redirect: "manual",
    });

    return fetch(enrichedRequest);
  },
} satisfies ExportedHandler<Env>;

// --- JWT Decoding ---

interface JWTResult {
  payload: Record<string, unknown> | null;
  token: string | null;
  error: string | null;
}

function decodeAccessJWT(cookieHeader: string | null): JWTResult {
  if (!cookieHeader) {
    return { payload: null, token: null, error: "No cookie header" };
  }

  const cookies = cookieHeader.split(";").map((c) => c.trim());
  const authCookie = cookies.find((c) => c.startsWith("CF_Authorization="));

  if (!authCookie) {
    console.error("No CF_Authorization cookie found");
    return { payload: null, token: null, error: "No CF_Authorization cookie" };
  }

  const token = authCookie.substring("CF_Authorization=".length);

  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      console.error("JWT malformed: expected 3 parts, got " + parts.length);
      return { payload: null, token, error: "Malformed JWT" };
    }

    const payload = JSON.parse(base64urlDecode(parts[1]));
    return { payload, token, error: null };
  } catch (e) {
    console.error("JWT decode failed:", e);
    return { payload: null, token, error: "JWT decode failed" };
  }
}

function base64urlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4;
  if (pad) {
    base64 += "=".repeat(4 - pad);
  }
  return atob(base64);
}

// --- FR-003: Fetch WARP Virtual IP via Teamnet API ---

const CF_API_BASE = "https://api.cloudflare.com/client/v4";

async function fetchVirtualIP(
  env: Env,
  jwt: JWTResult
): Promise<string | null> {
  if (!jwt.payload) return null;

  const deviceId = jwt.payload.device_id as string | undefined;
  if (!deviceId) {
    console.error("JWT payload missing device_id");
    return null;
  }

  if (!env.USER_EMAIL || !env.ACCOUNT_KEY || !env.CF_ACCOUNT_ID) {
    console.error("Missing secrets for teamnet API (USER_EMAIL, ACCOUNT_KEY, or CF_ACCOUNT_ID)");
    return null;
  }

  try {
    const url = `${CF_API_BASE}/accounts/${env.CF_ACCOUNT_ID}/teamnet/devices/ips?device_ids[0]=${encodeURIComponent(deviceId)}`;
    const resp = await fetch(url, {
      headers: {
        "X-Auth-Email": env.USER_EMAIL,
        "X-Auth-Key": env.ACCOUNT_KEY,
      },
    });

    const json = (await resp.json()) as {
      success: boolean;
      result: Array<{
        device_id: string;
        device_ips: { ipv4: string; ipv6: string };
      }>;
      errors?: Array<{ message: string }>;
    };

    if (!json.success) {
      const msg = json.errors?.map((e) => e.message).join("; ") ?? "Unknown API error";
      console.error("Teamnet API error:", msg);
      return null;
    }

    const match = json.result.find((r) => r.device_id === deviceId);
    if (!match?.device_ips?.ipv4) {
      console.error("No WARP virtual IP found for device:", deviceId);
      return null;
    }

    return match.device_ips.ipv4;
  } catch (e) {
    console.error("Teamnet API fetch failed:", e);
    return null;
  }
}

// --- FR-004: Fetch Serial Number via get-identity ---

async function fetchSerialNumber(
  jwt: JWTResult,
  cookieHeader: string | null
): Promise<string | null> {
  if (!jwt.payload || !jwt.token) return null;

  const iss = jwt.payload.iss as string | undefined;
  if (!iss) {
    console.error("JWT payload missing iss");
    return null;
  }

  try {
    const url = `${iss}/cdn-cgi/access/get-identity`;
    const resp = await fetch(url, {
      headers: { cookie: `CF_Authorization=${jwt.token}` },
    });

    if (!resp.ok) {
      console.error(`get-identity returned HTTP ${resp.status}`);
      return null;
    }

    const identity = (await resp.json()) as {
      devicePosture?: Record<
        string,
        {
          type: string;
          check: { value?: string };
        }
      >;
    };

    if (!identity.devicePosture) {
      console.error("get-identity response has no devicePosture field");
      return null;
    }

    // Find the serial_number posture check
    for (const entry of Object.values(identity.devicePosture)) {
      if (entry.type === "serial_number" && entry.check?.value) {
        return entry.check.value;
      }
    }

    console.error("No serial_number device posture entry found");
    return null;
  } catch (e) {
    console.error("get-identity fetch failed:", e);
    return null;
  }
}
