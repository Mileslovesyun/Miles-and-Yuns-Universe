import { randomBytes, createHash, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
export const token = () => randomBytes(32).toString('base64url')
export const digest = value => createHash('sha256').update(value).digest('hex')
export async function hashPassword(password) {
  if (typeof password !== 'string' || password.length < 14 || password.length > 256) throw new Error('Invalid synthetic passphrase')
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 })
  return `scrypt$${salt}$${hash.toString('hex')}`
}
export async function verifyPassword(password, stored) {
  const [scheme, salt, hex] = String(stored).split('$')
  if (scheme !== 'scrypt' || !/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(hex)) return false
  const actual = await scrypt(password, salt, 64, { N: 16384, r: 8, p: 1 })
  return timingSafeEqual(actual, Buffer.from(hex, 'hex'))
}
export function assertId(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9_-]{8,64}$/.test(value)) throw Object.assign(new Error('Invalid identifier'), { statusCode: 400 })
  return value
}
