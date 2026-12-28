'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Alert, Button, Field, INPUT } from '@/components/portal/ui'
import { api, useAction } from '@/lib/portal/api'

/** Where to go afterwards — only ever a page of the portal, never another site. */
function destination(): string {
  const next = new URLSearchParams(window.location.search).get('next') ?? ''
  const url = new URL(next || '/portal', window.location.origin)
  const inside = url.origin === window.location.origin && /^\/portal(\/|$)/.test(url.pathname)
  return inside && !url.pathname.startsWith('/portal/login') ? url.pathname : '/portal'
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { busy, error, run } = useAction()

  return (
    <main className="grid min-h-dvh place-items-center bg-[#f7f5ef] p-5">
      <form
        method="post"
        className="w-full max-w-sm rounded-xl border border-[#193174]/12 bg-white p-7"
        onSubmit={(e) => {
          e.preventDefault()
          void run(async () => {
            await api('/auth/login', { method: 'POST', body: { email: email.trim(), password } })
            window.location.assign(destination())
          })
        }}
      >
        <img src="/sml-logo.svg" alt="SML" className="mb-5 h-10 w-auto" />
        <h1 className="m-0 mb-5 text-xl font-bold">Sign in to the staff portal</h1>
        <Alert>{error?.message}</Alert>
        <Field label="Email" error={error?.fields.email}>
          <input type="email" name="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
        </Field>
        <Field label="Password">
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={INPUT}
          />
        </Field>
        <Button type="submit" tone="primary" disabled={busy} className="w-full">
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
        <p className="m-0 mt-5 text-center text-sm">
          No account yet?{' '}
          <Link href="/portal/signup" className="font-semibold text-[#193174] underline underline-offset-2">
            Ask for one
          </Link>
        </p>
      </form>
    </main>
  )
}
