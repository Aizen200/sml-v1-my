import { isIP } from 'node:net'

import { config } from '../config.js'
import { prisma } from '../db.js'

/** an address's country doesn't change often — a month is plenty */
const CACHE_DAYS = 30
const TIMEOUT_MS = 1500

/** Private, loopback and link-local addresses have no country to find. */
function isPublic(ip: string): boolean {
  if (!isIP(ip)) return false
  return !(
    /^(10|127)\./.test(ip) ||
    /^192\.168\./.test(ip) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    /^169\.254\./.test(ip) ||
    ip === '::1' ||
    /^f[cd]/i.test(ip) ||
    /^fe80:/i.test(ip)
  )
}

/**
 * The visitor's country from IPinfo Lite, or null. Only reached when the host
 * sent no country header; answers are cached in the ip_lookups table, and any
 * failure (no token, timeout, quota) just returns null so detection moves on.
 */
export async function countryFromIp(ip: string | null): Promise<string | null> {
  if (!config.IPINFO_TOKEN || !ip || !isPublic(ip)) return null

  const cutoff = new Date(Date.now() - CACHE_DAYS * 86_400_000)
  const hit = await prisma.ipLookup.findUnique({ where: { ip } })
  if (hit && hit.fetchedAt > cutoff) return hit.country

  try {
    const res = await fetch(
      `https://api.ipinfo.io/lite/${encodeURIComponent(ip)}?token=${config.IPINFO_TOKEN}`,
      { signal: AbortSignal.timeout(TIMEOUT_MS) },
    )
    if (!res.ok) return null
    const data = (await res.json()) as { country_code?: string }
    const country = /^[A-Z]{2}$/.test(data.country_code ?? '') ? data.country_code! : null

    await prisma.ipLookup.upsert({
      where: { ip },
      create: { ip, country },
      update: { country, fetchedAt: new Date() },
    })
    return country
  } catch (error) {
    console.warn('IPinfo lookup failed:', (error as Error).message)
    return null
  }
}
