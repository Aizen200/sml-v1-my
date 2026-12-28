import type { CookieOptions, Request, RequestHandler } from 'express'

import { config } from '../config.js'
import { prisma } from '../db.js'
import type { RoleName } from '../generated/prisma/client.js'
import type { Actor } from '../lib/audit.js'
import { HttpError } from '../lib/errors.js'
import { SESSION_TTL_SECONDS, findSession } from '../lib/sessions.js'

export const SESSION_COOKIE = 'sml_staff'

/**
 * The browser only ever talks to the website, which passes these routes on to
 * this server (frontend/next.config.ts). That makes this a first-party cookie,
 * so SameSite=Strict works, and it is what protects the routes from CSRF.
 */
export const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: 'strict',
  path: '/api',
}
export const SESSION_MAX_AGE_MS = SESSION_TTL_SECONDS * 1000

export interface Staff {
  id: string
  email: string
  fullName: string
  roles: RoleName[]
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      staff?: Staff
    }
  }
}

export function sessionToken(req: Request): string | null {
  for (const part of (req.get('cookie') ?? '').split(';')) {
    const [name, value] = part.trim().split('=')
    if (name === SESSION_COOKIE && value) return value
  }
  return null
}

/**
 * Requires a signed-in, active user. The account is read afresh each time, so
 * a change of roles, or being disabled, counts from the very next request.
 */
export const requireStaff: RequestHandler = async (req, res, next) => {
  res.set('Cache-Control', 'no-store')
  const token = sessionToken(req)
  const userId = token && (await findSession(token))
  const user = userId
    ? await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true, fullName: true, isActive: true, roles: { select: { role: true } } },
      })
    : null
  if (!user?.isActive) throw new HttpError(401, 'Please sign in')
  req.staff = { id: user.id, email: user.email, fullName: user.fullName, roles: user.roles.map((r) => r.role) }
  next()
}

/** Requires one of these roles. Goes after requireStaff. */
export const requireRole =
  (...allowed: RoleName[]): RequestHandler =>
  (req, _res, next) => {
    if (!staffOf(req).roles.some((role) => allowed.includes(role))) throw new HttpError(403, 'Your role does not have access to this')
    next()
  }

export function staffOf(req: Request): Staff {
  if (!req.staff) throw new HttpError(401, 'Please sign in')
  return req.staff
}

export const actorOf = (req: Request): Actor => ({ id: staffOf(req).id, ip: req.ip })
