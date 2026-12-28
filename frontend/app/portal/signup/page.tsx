'use client'

import Link from 'next/link'
import { useState } from 'react'

import { Alert, Button, Field, INPUT } from '@/components/portal/ui'
import { api, useAction } from '@/lib/portal/api'

export default function SignupPage() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [sent, setSent] = useState(false)
  const { busy, error, run } = useAction()

  return (
    <main className="grid min-h-dvh place-items-center bg-[#f7f5ef] p-5">
      <div className="w-full max-w-sm rounded-xl border border-[#193174]/12 bg-white p-7">
        <img src="/sml-logo.svg" alt="SML" className="mb-5 h-10 w-auto" />
        <h1 className="m-0 mb-5 text-xl font-bold">{sent ? 'Request sent' : 'Ask for a staff account'}</h1>
        {sent ? (
          <Alert tone="info">An admin has to approve your account and give it a role. After that you can sign in with your email and password.</Alert>
        ) : (
          <form
            method="post"
            onSubmit={async (e) => {
              e.preventDefault()
              if (await run(() => api('/auth/signup', { method: 'POST', body: { ...form, email: form.email.trim() } }))) setSent(true)
            }}
          >
            <Alert>{error?.message}</Alert>
            <Field label="Full name" error={error?.fields.fullName}>
              <input
                name="name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className={INPUT}
              />
            </Field>
            <Field label="Work email" error={error?.fields.email}>
              <input
                type="email"
                name="email"
                autoComplete="username"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={INPUT}
              />
            </Field>
            <Field label="Password" hint="At least 8 characters." error={error?.fields.password}>
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={200}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={INPUT}
              />
            </Field>
            <Button type="submit" tone="primary" disabled={busy} className="w-full">
              {busy ? 'Sending…' : 'Send request'}
            </Button>
          </form>
        )}
        <p className="m-0 mt-5 text-center text-sm">
          <Link href="/portal/login" className="font-semibold text-[#193174] underline underline-offset-2">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
