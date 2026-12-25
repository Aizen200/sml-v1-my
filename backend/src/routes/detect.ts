import { Router } from 'express'
import { z } from 'zod'

import { config } from '../config.js'
import { getCatalog } from '../lib/catalog.js'
import { detect } from '../lib/detect.js'

export const detectRouter = Router()

const query = z.object({
  preferred: z.string().max(8).optional(),
  country: z.string().regex(/^[A-Za-z]{2}$/).optional(),
  region: z.string().regex(/^[A-Za-z0-9]{1,3}$/).optional(),
  ip: z.ipv4().or(z.ipv6()).optional(),
})

/**
 * Which language this visitor should get, and why.
 *
 * Called by the website's proxy (forwarding the visitor's headers), or directly
 * from a browser. `?country=IN&region=MH` overrides location for testing;
 * `?ip=` is honoured outside production only, so nobody can spend the IPinfo
 * quota looking up arbitrary addresses.
 */
detectRouter.get('/', async (req, res) => {
  const params = query.parse(req.query)
  const catalog = await getCatalog()
  const result = await detect(
    req,
    {
      preferred: params.preferred,
      country: params.country,
      region: params.region,
      ip: config.isProduction ? undefined : params.ip,
    },
    catalog,
  )
  // the answer depends on who asks — never let a shared cache keep it
  res.set('Cache-Control', 'private, no-store')
  res.json(result)
})
