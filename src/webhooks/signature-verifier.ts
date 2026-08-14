import { createHmac, timingSafeEqual } from 'node:crypto';

const prefix = 'sha256=';

export function verifyGitHubSignature(payload: Buffer, signature: string | undefined, secret: string): boolean {
  if (signature === undefined || !signature.startsWith(prefix)) return false;

  const expected = createHmac('sha256', secret).update(payload).digest();
  const suppliedHex = signature.slice(prefix.length);
  if (!/^[0-9a-f]{64}$/iu.test(suppliedHex)) return false;

  const supplied = Buffer.from(suppliedHex, 'hex');
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}
