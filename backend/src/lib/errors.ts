import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError, z } from 'zod'

/** An error that carries the HTTP status it should be answered with. */
export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message)
  }
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new HttpError(404, `No route for ${req.method} ${req.path}`))
}

/** Last in the chain: turns any thrown error into a JSON answer. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({ error: 'Invalid request', details: z.flattenError(err) })
    return
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, ...(err.details ? { details: err.details } : {}) })
    return
  }
  // body-parser marks malformed JSON with a status of its own
  if (typeof err?.status === 'number' && err.status < 500) {
    res.status(err.status).json({ error: err.message })
    return
  }
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
}
