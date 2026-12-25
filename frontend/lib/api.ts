/**
 * Where the backend lives. NEXT_PUBLIC_ so the browser can reach it too (for
 * regional prices); the server-side calls use the same address.
 */
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000').replace(/\/+$/, '')
