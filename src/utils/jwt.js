const SECRET_KEY = "mysecret123";

function base64UrlEncodeUint8(uint8) {
  let binary = "";
  for (let i = 0; i < uint8.length; i++) {
    binary += String.fromCharCode(uint8[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlEncodeString(str) {
  // UTF-8 safe base64url encode
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let b of bytes) binary += String.fromCharCode(b);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecodeToString(b64url) {
  let b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const binary = atob(b64);
  const bytes = Uint8Array.from(binary.split("").map((c) => c.charCodeAt(0)));
  return new TextDecoder().decode(bytes);
}

export async function createJWT(
  payload = {},
  secret = SECRET_KEY,
  expiresInSec = 3600
) {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const payloadWithTimes = {
    ...payload,
    iat: now,
    exp: now + expiresInSec,
  };

  const headerB64 = base64UrlEncodeString(JSON.stringify(header));
  const payloadB64 = base64UrlEncodeString(JSON.stringify(payloadWithTimes));
  const data = `${headerB64}.${payloadB64}`;

  const enc = new TextEncoder();
  const keyData = enc.encode(secret);
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    cryptoKey,
    enc.encode(data)
  );
  const signatureB64 = base64UrlEncodeUint8(new Uint8Array(signatureBuffer));

  return `${data}.${signatureB64}`;
}

export async function verifyJWT(token, secret = SECRET_KEY) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const [headerB64, payloadB64, signatureB64] = parts;
    const data = `${headerB64}.${payloadB64}`;

    const enc = new TextEncoder();
    const keyData = enc.encode(secret);
    const cryptoKey = await crypto.subtle.importKey(
      "raw",
      keyData,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const expectedSigBuf = await crypto.subtle.sign(
      "HMAC",
      cryptoKey,
      enc.encode(data)
    );
    const expectedSigB64 = base64UrlEncodeUint8(new Uint8Array(expectedSigBuf));

    if (signatureB64 !== expectedSigB64) return false;

    // check expiry
    const payloadJson = JSON.parse(base64UrlDecodeToString(payloadB64));
    if (payloadJson.exp && payloadJson.exp < Math.floor(Date.now() / 1000))
      return false;

    return payloadJson; // return payload if valid
  } catch (e) {
    return false;
  }
}

export function decodeJWT(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(base64UrlDecodeToString(parts[1]));
    return payload;
  } catch {
    return null;
  }
}
