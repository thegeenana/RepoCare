import { describe, expect, it } from 'vitest';
import { verifyGitHubSignature } from '../src/webhooks/signature-verifier.js';

describe('verifyGitHubSignature', () => {
  const payload = Buffer.from('Hello, World!', 'utf8');
  const secret = "It's a Secret to Everybody";

  it("accepts GitHub's published HMAC-SHA256 test vector", () => {
    expect(verifyGitHubSignature(payload,
      'sha256=757107ea0eb2509fc211221cce984b8a37570b6d7586c22c46f4379c8b043e17', secret)).toBe(true);
  });

  it.each([undefined, 'sha1=abc', 'sha256=not-hex', `sha256=${'0'.repeat(64)}`])(
    'rejects an untrusted signature: %s',
    (signature) => {
      expect(verifyGitHubSignature(payload, signature, secret)).toBe(false);
    },
  );
});
