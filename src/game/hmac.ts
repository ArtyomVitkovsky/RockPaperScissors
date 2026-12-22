export function bytesToHex(bytes: Uint8Array): string {
  let accum: string = "";
  for (const byte of bytes) {
    accum += byte.toString(16).padStart(2, "0");
  }
  return accum;
}

export function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const clean = hex.trim().toLowerCase();
  if (clean.length === 0) {
    throw new Error("Key can't be empty");
  }

  if (clean.length % 2 !== 0 || !/^[0-9a-f]+$/.test(clean)) {
    throw new Error(
      "Key must be a hexadecimal string (0-9, a-f) of even length.",
    );
  }

  const bytes = new Uint8Array(clean.length / 2);

  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }

  return bytes;
}

export function generateKeyHex(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);

  crypto.getRandomValues(bytes);

  return bytesToHex(bytes);
}

export async function hmacSha256Hex(
  keyHex: string,
  message: string,
): Promise<string> {
  const keyBytes = hexToBytes(keyHex);

  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );

  const data = new TextEncoder().encode(message);

  const signtaure = await crypto.subtle.sign("HMAC", cryptoKey, data);

  return bytesToHex(new Uint8Array(signtaure));
}

export async function verifyHmac(
  keyHex: string,
  message: string,
  expectedHex: string,
): Promise<boolean> {
  const actual = await hmacSha256Hex(keyHex, message);

  return actual === expectedHex.trim().toLowerCase();
}
