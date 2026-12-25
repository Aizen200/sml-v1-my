import { timingSafeEqual } from 'node:crypto'
import type { RequestHandler } from 'express'

import { config } from '../config.js'
import { HttpError } from '../lib/errors.js'

/** Constant-time comparison, so the key can't be guessed one character at a time. */
function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

/**
 * Guards the endpoints that change data. Expects
 * `Authorization: Bearer <ADMIN_API_KEY>`; with no key configured, every write
 * is refused rather than left open.
 */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!config.ADMIN_API_KEY) {
    next(new HttpError(503, 'Admin endpoints are disabled: ADMIN_API_KEY is not set'))
    return
  }
  const header = req.get('authorization') ?? ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token || !safeEqual(token, config.ADMIN_API_KEY)) {
    next(new HttpError(401, 'Missing or invalid admin API key'))
    return
  }
  next()
}
