const PROJECT_ID = "nafi-notes";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

let cachedKeys = null;
let cachedAt = 0;

function base64UrlToBytes(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
}
function decodeJson(part) {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(part)));
}

async function getKeys() {
  if (cachedKeys && Date.now() - cachedAt < 60 * 60 * 1000) return cachedKeys;
  const response = await fetch(JWKS_URL);
  if (!response.ok) throw new Error("Could not load signing keys");
  const data = await response.json();
  cachedKeys = data.keys || [];
  cachedAt = Date.now();
  return cachedKeys;
}

export async function verifyFirebaseToken(token) {
  if (!token || typeof token !== "string") throw new Error("Login required");
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid login token");
  const header = decodeJson(parts[0]);
  const payload = decodeJson(parts[1]);
  const now = Math.floor(Date.now() / 1000);

  if (header.alg !== "RS256") throw new Error("Invalid login token");
  if (payload.aud !== PROJECT_ID) throw new Error("Wrong project");
  if (payload.iss !== `https://securetoken.google.com/${PROJECT_ID}`) throw new Error("Wrong issuer");
  if (!payload.sub) throw new Error("No user");
  if (payload.exp <= now) throw new Error("Login expired, please log in again");
  if (payload.iat > now + 300) throw new Error("Invalid login token");

  const keys = await getKeys();
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) throw new Error("Unknown signing key");
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );
  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    base64UrlToBytes(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`)
  );
  if (!valid) throw new Error("Invalid login token");
  return { uid: payload.sub, email: payload.email || "" };
}

export function bearerToken(request) {
  const header = request.headers.get("authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}
