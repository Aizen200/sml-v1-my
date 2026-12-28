import type { Metadata } from 'next'
import { Montserrat } from 'next/font/google'

import { vars } from '@/lib/css'

import '../globals.css'

/** The staff portals: a root layout of their own, outside the site's languages, header and footer. */
const montserrat = Montserrat({ subsets: ['latin'], display: 'swap', variable: '--font-montserrat' })

/* the font stack in globals.css names these two as well, and is dropped whole if
   either is missing. The portals make do with the system's own faces for them. */
const systemFonts = vars({ '--font-devanagari': 'system-ui', '--font-gujarati': 'system-ui' })

export const metadata: Metadata = {
  title: 'SML Portal',
  icons: { icon: '/sml-logo.svg' },
  robots: { index: false, follow: false },
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable} style={systemFonts}>
      <body>{children}</body>
    </html>
  )
}
