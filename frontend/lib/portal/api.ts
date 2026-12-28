'use client'

import { useCallback, useEffect, useState } from 'react'

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** messages for single fields, by field name */
    public fields: Record<string, string[]> = {},
  ) {
    super(message)
  }
}

/**
 * Calls a staff route. The path is on this site: next.config.ts passes it on to
 * the backend, which is what lets the sign-in cookie stay first-party.
 */
export async function api<T = void>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}) {
  const { method = 'GET', body, signal } = options
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
  }
  const data = await res.json().catch(() => null)
  if (res.ok) return data as T
  if (res.status === 401 && path !== '/auth/login') {
    window.location.assign(`/portal/login?next=${encodeURIComponent(window.location.pathname)}`)
  }
  throw new ApiError(res.status, data?.error ?? 'The server could not be reached. Please try again.', data?.details?.fieldErrors)
}

/** Drops the empty values, so an unset filter isn't sent. */
export function query(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(values)) if (value) params.set(key, String(value))
  return params.size ? `?${params}` : ''
}

/** Loads `path`, and again whenever it changes. The old data stays until the new arrives. */
export function useApi<T>(path: string) {
  const [state, setState] = useState<{ path: string; data?: T; error?: string }>()
  const [round, setRound] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api<T>(path, { signal: controller.signal }).then(
      (data) => setState({ path, data }),
      (error: Error) => {
        if (!controller.signal.aborted) setState({ path, error: error.message })
      },
    )
    return () => controller.abort()
  }, [path, round])

  const reload = useCallback(() => setRound((n) => n + 1), [])
  return { data: state?.data, error: state?.error, loading: state?.path !== path, reload }
}

/** Runs one change at a time and keeps what went wrong, for showing by the button. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const run = useCallback(async (action: () => Promise<unknown>): Promise<boolean> => {
    setBusy(true)
    setError(null)
    try {
      await action()
      return true
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, e instanceof Error ? e.message : 'Something went wrong'))
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  return { busy, error, run }
}
