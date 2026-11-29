import crypto from 'crypto'

interface ResetTokenPayload {
  uid: string
  exp: number
  pfp: string // password hash fingerprint to ensure single-use token
}

function getSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (!secret) {
    throw new Error('AUTH_SECRET or NEXTAUTH_SECRET is not configured')
  }
  return secret
}

function sign(data: string): string {
  return crypto
    .createHmac('sha256', getSecret())
    .update(data)
    .digest('base64url')
}

export function createPasswordResetToken(
  userId: string,
  passwordHash: string,
  expiresInMs = 15 * 60 * 1000
): string {
  const payload: ResetTokenPayload = {
    uid: userId,
    exp: Date.now() + expiresInMs,
    pfp: passwordHash.slice(0, 12),
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const signature = sign(encoded)
  return `${encoded}.${signature}`
}

export function verifyPasswordResetToken(
  token: string
): ResetTokenPayload | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 2) return null

    const [encoded, signature] = parts
    const expectedSig = sign(encoded)

    const sigBuf = Buffer.from(signature)
    const expectedBuf = Buffer.from(expectedSig)
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      return null
    }

    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as ResetTokenPayload

    if (!payload.uid || !payload.exp || !payload.pfp) return null
    if (Date.now() > payload.exp) return null

    return payload
  } catch {
    return null
  }
}
