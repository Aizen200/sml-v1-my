import path from 'node:path'
import type { NextConfig } from 'next'

import { LOCALES } from './lib/i18n/config'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // a stray lockfile in the home directory makes Next infer the wrong workspace
  // root, so pin it to this project
  turbopack: { root: path.resolve(import.meta.dirname) },
  async redirects() {
    return [
      // redirects run before proxy.ts, so the unprefixed form is fixed here and
      // then picks up its language there
      {
        source: '/products/:slug',
        destination: '/product/:slug',
        permanent: true,
      },
      {
        source: `/:lang(${LOCALES.join('|')})/products/:slug`,
        destination: '/:lang/product/:slug',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
