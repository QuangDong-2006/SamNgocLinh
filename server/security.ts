import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

export function createToken() {
  return randomBytes(32).toString('base64url')
}

/** Only store a digest of the high-entropy token sent in the HTTP-only cookie. */
export function digestToken(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, key) => err ? reject(err) : resolve(key))
  })
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await derive(password, salt)
  return ['scrypt-v1', salt.toString('hex'), hash.toString('hex')].join('$')
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hash] = stored.split('$')
  const valid = scheme === 'scrypt-v1' && salt?.length === 32 && hash?.length === 128
  // Keep the work per authentication attempt comparable for unknown users.
  const computed = await derive(password, valid ? Buffer.from(salt, 'hex') : Buffer.alloc(16))
  return Boolean(valid) && timingSafeEqual(computed, Buffer.from(hash, 'hex'))
}
