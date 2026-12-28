import { createHash, randomBytes } from 'node:crypto'
import { createClient } from 'redis'

import { config } from '../config.js'
import { HttpError } from './errors.js'

/**
 * Staff sessions, held in Redis, or in memory when REDIS_URL is not set. They
 * expire by themselves, and can all be revoked at once when an account is disabled.
 *
 *   sml:session:<hash>        → user id
 *   sml:user-sessions:<user>  → set of that user's session hashes
 *   sml:attempts:<key>        → recent sign-in attempts
 *
 * Only a hash of the token is stored: someone who can read Redis can't sign in
 * with what they find there.
 */
export const SESSION_TTL_SECONDS = 60 * 60 * 12

const sessionKey = (hash: string) => `sml:session:${hash}`
const userKey = (userId: string) => `sml:user-sessions:${userId}`
const attemptsKey = (key: string) => `sml:attempts:${key}`

interface Store {
  add(hash: string, userId: string): Promise<void>
  find(hash: string): Promise<string | null>
  remove(hash: string, userId: string): Promise<void>
  removeAll(userId: string): Promise<void>
  /** counts one more attempt and returns the total within the window */
  countAttempt(key: string, windowSeconds: number): Promise<number>
  clearAttempts(key: string): Promise<void>
  close(): Promise<void>
}

function redisStore(url: string): Store {
  const client = createClient({
    url,
    // fail straight away while disconnected, instead of leaving requests hanging
    disableOfflineQueue: true,
    // hosted Redis drops idle connections
    pingInterval: 60_000,
  })
  client.on('error', (error: Error) => console.error('[redis]', error.message || error))
  // keeps retrying in the background; the public API doesn't wait for it
  client.connect().catch((error: Error) => console.error('[redis]', error.message || error))

  return {
    async add(hash, userId) {
      await client
        .multi()
        .set(sessionKey(hash), userId, { EX: SESSION_TTL_SECONDS })
        .sAdd(userKey(userId), hash)
        .expire(userKey(userId), SESSION_TTL_SECONDS)
        .exec()
    },
    find: (hash) => client.get(sessionKey(hash)),
    async remove(hash, userId) {
      await client.multi().del(sessionKey(hash)).sRem(userKey(userId), hash).exec()
    },
    async removeAll(userId) {
      const hashes = await client.sMembers(userKey(userId))
      await client.del([userKey(userId), ...hashes.map(sessionKey)])
    },
    async countAttempt(key, windowSeconds) {
      const [count] = await client
        .multi()
        .incr(attemptsKey(key))
        // NX: the window runs from the first attempt
        .expire(attemptsKey(key), windowSeconds, 'NX')
        .exec()
      return Number(count)
    },
    async clearAttempts(key) {
      await client.del(attemptsKey(key))
    },
    async close() {
      client.destroy()
    },
  }
}

/**
 * Without Redis. Everyone is signed out when the server restarts, and it only
 * works with a single server, since each would have sessions of its own.
 */
function memoryStore(): Store {
  const sessions = new Map<string, { userId: string; expires: number }>()
  const attempts = new Map<string, { count: number; expires: number }>()
  // Redis drops expired entries by itself; here they would pile up
  setInterval(() => {
    const now = Date.now()
    for (const map of [sessions, attempts]) for (const [key, { expires }] of map) if (expires <= now) map.delete(key)
  }, 10 * 60_000).unref()
  return {
    async add(hash, userId) {
      sessions.set(hash, { userId, expires: Date.now() + SESSION_TTL_SECONDS * 1000 })
    },
    async find(hash) {
      const session = sessions.get(hash)
      if (session && session.expires > Date.now()) return session.userId
      sessions.delete(hash)
      return null
    },
    async remove(hash) {
      sessions.delete(hash)
    },
    async removeAll(userId) {
      for (const [hash, session] of sessions) if (session.userId === userId) sessions.delete(hash)
    },
    async countAttempt(key, windowSeconds) {
      const now = Date.now()
      const current = attempts.get(key)
      const next =
        current && current.expires > now
          ? { ...current, count: current.count + 1 }
          : { count: 1, expires: now + windowSeconds * 1000 }
      attempts.set(key, next)
      return next.count
    },
    async clearAttempts(key) {
      attempts.delete(key)
    },
    async close() {},
  }
}

function openStore(): Store {
  if (config.REDIS_URL) return redisStore(config.REDIS_URL)
  console.warn('REDIS_URL is not set: keeping staff sessions in memory, so a restart signs everyone out')
  return memoryStore()
}

const store = openStore()

/** Runs a store operation, answering 503 when the store can't be reached. */
async function withStore<T>(run: (store: Store) => Promise<T>): Promise<T> {
  try {
    return await run(store)
  } catch (error) {
    console.error('[sessions]', error)
    throw new HttpError(503, 'Sign-in is temporarily unavailable. Please try again shortly.')
  }
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** Starts a session and returns the token for the browser to hold. */
export async function createSession(userId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  await withStore((s) => s.add(hashToken(token), userId))
  return token
}

export const findSession = (token: string) => withStore((s) => s.find(hashToken(token)))
export const endSession = (token: string, userId: string) => withStore((s) => s.remove(hashToken(token), userId))
export const revokeSessions = (userId: string) => withStore((s) => s.removeAll(userId))
export const countAttempt = (key: string, windowSeconds: number) =>
  withStore((s) => s.countAttempt(key, windowSeconds))
export const clearAttempts = (key: string) => withStore((s) => s.clearAttempts(key))
export const closeSessions = async () => store.close()
