import type { Request } from 'express'
import type { z } from 'zod'

import { HttpError } from './errors.js'

/**
 * Checks a request against a `{ params, query, body }` schema and returns the
 * parsed values. A failure answers 400 with the messages keyed by field name,
 * so a form can show each one beside its input.
 */
export function parseRequest<T extends z.ZodType>(schema: T, req: Request): z.output<T> {
  const result = schema.safeParse({ params: req.params, query: req.query, body: req.body })
  if (result.success) return result.data

  const fieldErrors: Record<string, string[]> = {}
  for (const issue of result.error.issues) {
    // path is e.g. ['body', 'email'] or ['body', 'roles', 0]
    const [source, name, nested] = issue.path
    // content fields sit one level down, in ['body', 'payload', 'seoTitle']
    const field = String((name === 'payload' && nested) || name || source || 'request')
    ;(fieldErrors[field] ??= []).push(issue.message)
  }
  throw new HttpError(400, 'Invalid request', { fieldErrors })
}
