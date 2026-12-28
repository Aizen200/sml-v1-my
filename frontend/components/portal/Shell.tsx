'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createContext, useContext, useState, type ReactNode } from 'react'

import { api, useAction, useApi } from '@/lib/portal/api'
import type { Me, Notification, Role } from '@/lib/portal/types'
import { Alert, Button, dateTime } from './ui'

const PORTALS: { role: Role; name: string; home: string; links: { href: string; label: string }[] }[] = [
  {
    role: 'ADMIN',
    name: 'Admin',
    home: '/portal/admin',
    links: [
      { href: '/portal/products', label: 'Products' },
      { href: '/portal/admin/content', label: 'Content & publishing' },
      { href: '/portal/admin/users', label: 'Users & roles' },
      { href: '/portal/admin/leads', label: 'Leads' },
      { href: '/portal/admin/documents', label: 'Documents' },
      { href: '/portal/admin/audit', label: 'Audit trail' },
    ],
  },
  {
    role: 'BLOG_MANAGER',
    name: 'Blog',
    home: '/portal/blog',
    links: [
      { href: '/portal/blog', label: 'Posts' },
      { href: '/portal/blog/new', label: 'New post' },
    ],
  },
  {
    role: 'PRODUCT_MANAGER',
    name: 'Products',
    home: '/portal/products',
    links: [
      { href: '/portal/products', label: 'All products' },
      { href: '/portal/products/new', label: 'Add a product' },
    ],
  },
]

export const portalsFor = (roles: Role[]) => PORTALS.filter((p) => roles.includes(p.role))

const MeContext = createContext<Me | null>(null)
export function useMe(): Me {
  const me = useContext(MeContext)
  if (!me) throw new Error('useMe must be called inside <Shell>')
  return me
}

function Notifications() {
  const { data, reload } = useApi<{ items: Notification[]; unread: number }>('/notifications')
  const [open, setOpen] = useState(false)
  const unread = data?.unread ?? 0

  const toggle = async () => {
    setOpen(!open)
    if (!open || unread === 0) {
      reload()
      return
    }
    // closing the list counts as having read it
    await api('/notifications/read-all', { method: 'POST' }).catch(() => {})
    reload()
  }

  return (
    <div className="relative">
      <Button onClick={toggle} aria-expanded={open}>
        Notifications{unread > 0 && ` (${unread})`}
      </Button>
      {open && (
        <ul className="absolute right-0 top-full z-20 m-0 mt-2 max-h-96 w-80 max-w-[calc(100vw-2rem)] list-none overflow-y-auto rounded-xl border border-[#193174]/12 bg-white p-0 shadow-xl">
          {!data?.items.length && <li className="p-4 text-sm">Nothing yet.</li>}
          {data?.items.map((n) => (
            <li key={n.id} className={`border-b border-[#193174]/8 px-4 py-3 text-sm ${n.isRead ? '' : 'bg-[#43791f]/6'}`}>
              <strong className="block text-[#193174]">{n.title}</strong>
              <span className="block break-words">{n.message}</span>
              <span className="text-xs">{dateTime(n.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** The frame around every portal page. The backend checks the role on each request; this only hides what it would refuse. */
export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { data, error } = useApi<{ user: Me }>('/auth/me')
  const { busy, run } = useAction()

  if (!data) {
    return <div className="grid min-h-dvh place-items-center p-6 text-sm">{error ? <Alert>{error}</Alert> : 'Loading…'}</div>
  }

  const portals = portalsFor(data.user.roles)
  const within = (path: string) => pathname === path || pathname.startsWith(`${path}/`)
  const current = PORTALS.find((p) => within(p.home))
  // admins use the product pages too, through a link of their own
  const allowed = !current || portals.some((p) => within(p.home) || p.links.some((l) => within(l.href)))
  // the most specific link wins, so "Posts" isn't lit on "New post" too
  const active = portals
    .flatMap((p) => p.links)
    .filter((l) => within(l.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href

  const signOut = () =>
    run(async () => {
      await api('/auth/logout', { method: 'POST' })
      window.location.assign('/portal/login')
    })

  return (
    <MeContext.Provider value={data.user}>
      <div className="min-h-dvh bg-[#f7f5ef] md:grid md:grid-cols-[240px_1fr]">
        <aside className="bg-[#193174] p-4 text-white md:sticky md:top-0 md:h-dvh md:overflow-y-auto">
          <Link href="/portal" className="block px-3 py-2 text-lg font-bold">
            SML Portal
          </Link>
          <nav aria-label="Portals" className="mt-2 flex gap-x-6 overflow-x-auto md:block">
            {portals.map((portal) => (
              <div key={portal.role} className="flex-none md:mb-5">
                <span className="block px-3 py-1 text-xs font-semibold text-white/70">{portal.name}</span>
                <div className="flex md:block">
                  {portal.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={link.href === active ? 'page' : undefined}
                      className={`block whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold ${link.href === active ? 'bg-white text-[#193174]' : 'text-white hover:bg-white/10'}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </aside>
        <div className="min-w-0">
          <header className="flex flex-wrap items-center justify-end gap-3 border-b border-[#193174]/10 bg-white px-5 py-3 text-sm">
            <span className="mr-auto font-semibold text-[#193174]">{data.user.fullName}</span>
            <Notifications />
            <Button onClick={signOut} disabled={busy}>
              Sign out
            </Button>
          </header>
          <main className="mx-auto max-w-6xl p-5 md:p-8">
            {allowed ? children : <Alert>Your account does not have access to the {current.name} portal.</Alert>}
          </main>
        </div>
      </div>
    </MeContext.Provider>
  )
}
