import { describe, expect, it } from "vitest";
import {
  bytesToHex,
  generateKeyHex,
  hexToBytes,
  hmacSha256Hex,
  verifyHmac,
} from "./hmac";

describe("bytesToHex", () => {
  it("check bytes to HEX convertion", () => {
    const hexResult = bytesToHex(new Uint8Array([0x00, 0x0f, 0xa5, 0xff]));
    expect(hexResult).toBe("000fa5ff");
  });

  it("check empty array", () => {
    const hexResult = bytesToHex(new Uint8Array());
    expect(hexResult).toBe("");
  });
});

describe("hexToBytes", () => {
  it("check HEX to bytes convertion", () => {
    const bytesResult = hexToBytes("000fa5ff");
    expect(bytesResult).toStrictEqual(new Uint8Array([0x00, 0x0f, 0xa5, 0xff]));
  });

  it("check registries and whitespaces", () => {
    const bytesResult = hexToBytes(" ABcd ");
    expect(bytesResult).toStrictEqual(new Uint8Array([0xab, 0xcd]));
  });

  it("round-trips every byte value through bytesToHex", () => {
    const allBytes = new Uint8Array(256);
    for (let i = 0; i < 256; i += 1) {
      allBytes[i] = i;
    }

    expect(hexToBytes(bytesToHex(allBytes))).toStrictEqual(allBytes);
  });

  it("rejects empty, odd-length and non-hex strings", () => {
    for (const badHex of ["", "   ", "abc", "zz", "0g"]) {
      expect(() => hexToBytes(badHex)).toThrow();
    }
  });
});

describe("generateKeyHex", () => {
  it("creates 32 random bytes (64 hex characters) by default", () => {
    expect(generateKeyHex()).toMatch(/^[0-9a-f]{64}$/);
  });

  it("respects a custom byte length", () => {
    expect(generateKeyHex(16)).toHaveLength(32);
    expect(generateKeyHex(1)).toMatch(/^[0-9a-f]{2}$/);
  });

  it("does not repeat keys", () => {
    const keys = new Set(Array.from({ length: 50 }, () => generateKeyHex()));
    expect(keys.size).toBe(50);
  });
});

describe("hmacSha256Hex", () => {
  it("matches RFC 4231 test case 1", async () => {
    const digest = await hmacSha256Hex("0b".repeat(20), "Hi There");
    expect(digest).toBe(
      "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7",
    );
  });

  it("matches RFC 4231 test case 5", async () => {
    const digest = await hmacSha256Hex("0c".repeat(20), "Test With Truncation");
    expect(digest).toBe(
      "a3b6167473100ee06e0c796c2955552bfa6f7c0a6a8aef8b93f860aab0cd20c5",
    );
  });

  it("returns a 64-character lowercase hex string", async () => {
    const digest = await hmacSha256Hex(generateKeyHex(), "Rock");
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
  });

  it("is deterministic for the same key and message", async () => {
    const key = generateKeyHex();
    const first = await hmacSha256Hex(key, "Osiris");
    const second = await hmacSha256Hex(key, "Osiris");
    expect(second).toBe(first);
  });

  it("changes when the message, key or letter case changes", async () => {
    const key = generateKeyHex();
    const otherKey = generateKeyHex();
    const base = await hmacSha256Hex(key, "Rock");

    expect(await hmacSha256Hex(key, "Paper")).not.toBe(base);
    expect(await hmacSha256Hex(key, "rock")).not.toBe(base);
    expect(await hmacSha256Hex(otherKey, "Rock")).not.toBe(base);
  });

  it("handles non-ASCII move titles as UTF-8", async () => {
    const key = generateKeyHex();
    const digest = await hmacSha256Hex(key, "Озирис");
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    expect(await hmacSha256Hex(key, "Озирис")).toBe(digest);
  });

  it("rejects an invalid key", async () => {
    await expect(hmacSha256Hex("not-hex", "Rock")).rejects.toThrow();
  });
});

describe("verifyHmac", () => {
  it("accepts the matching digest regardless of case and spaces", async () => {
    const key = generateKeyHex();
    const digest = await hmacSha256Hex(key, "Scissors");

    expect(await verifyHmac(key, "Scissors", digest)).toBe(true);
    expect(await verifyHmac(key, "Scissors", ` ${digest.toUpperCase()} `)).toBe(
      true,
    );
  });

  it("rejects a different message, key or digest", async () => {
    const key = generateKeyHex();
    const digest = await hmacSha256Hex(key, "Scissors");

    expect(await verifyHmac(key, "Rock", digest)).toBe(false);
    expect(await verifyHmac(generateKeyHex(), "Scissors", digest)).toBe(false);
    expect(await verifyHmac(key, "Scissors", "0".repeat(64))).toBe(false);
    expect(await verifyHmac(key, "Scissors", digest.slice(0, 62))).toBe(false);
  });
});
