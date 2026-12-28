'use client'

import { useState } from 'react'

import { useMe } from '@/components/portal/Shell'
import { Alert, Badge, Button, dateOnly, Field, Filter, INPUT, label, Modal, PageHead, Pager, Table } from '@/components/portal/ui'
import { api, query, useAction, useApi } from '@/lib/portal/api'
import type { Page, Role, StaffUser } from '@/lib/portal/types'

const ROLES: Role[] = ['ADMIN', 'BLOG_MANAGER', 'PRODUCT_MANAGER']

const isPending = (user: StaffUser) => !user.isActive && user.roles.length === 0

/** Creates an account, changes the roles of the one given, or lets a signup in with them. */
function UserModal({ user, onDone, onClose }: { user: StaffUser | null; onDone: () => void; onClose: () => void }) {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [roles, setRoles] = useState<Role[]>(user?.roles ?? [])
  const { busy, error, run } = useAction()

  const approving = user !== null && isPending(user)

  const save = () =>
    approving
      ? api(`/admin/users/${user.id}/approve`, { method: 'POST', body: { roles } })
      : user
      ? api(`/admin/users/${user.id}/roles`, { method: 'PATCH', body: { roles } })
      : api('/admin/users', { method: 'POST', body: { ...form, email: form.email.trim(), roles } })

  return (
    <Modal title={approving ? `Approve ${user.fullName}` : user ? `Roles for ${user.fullName}` : 'Add a user'} onClose={onClose}>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run(save)) {
            onDone()
            onClose()
          }
        }}
      >
        <Alert>{error?.message}</Alert>
        {approving && (
          <Alert tone="info">
            Anyone can type any name and address into the signup form. Check with {user.email} that this request is theirs.
          </Alert>
        )}
        {!user && (
          <>
            <Field label="Full name" error={error?.fields.fullName}>
              <input required minLength={2} maxLength={100} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Email" error={error?.fields.email}>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={INPUT} />
            </Field>
            <Field label="Password" hint="At least 8 characters. Give it to them privately." error={error?.fields.password}>
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={INPUT}
              />
            </Field>
          </>
        )}
        <fieldset className="mb-5 border-0 p-0">
          <legend className="mb-1 text-sm font-semibold text-[#193174]">Roles</legend>
          {ROLES.map((role) => (
            <label key={role} className="flex items-center gap-2 py-1 text-sm">
              <input
                type="checkbox"
                checked={roles.includes(role)}
                onChange={(e) => setRoles(e.target.checked ? [...roles, role] : roles.filter((r) => r !== role))}
              />
              {label(role)}
            </label>
          ))}
        </fieldset>
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" tone="primary" disabled={busy || roles.length === 0}>
            {approving ? 'Approve' : user ? 'Save roles' : 'Add user'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

/** what each choice of the Account filter asks for */
const ACCOUNT: Record<string, { isActive?: string; pending?: string }> = {
  ACTIVE: { isActive: 'true' },
  DISABLED: { isActive: 'false', pending: 'false' },
  WAITING_FOR_APPROVAL: { pending: 'true' },
}

export default function UsersPage() {
  const me = useMe()
  const [filters, setFilters] = useState({ role: '', active: '', page: 1 })
  const { data, error, loading, reload } = useApi<Page<StaffUser>>(
    `/admin/users${query({
      role: filters.role,
      ...ACCOUNT[filters.active],
      page: filters.page,
    })}`,
  )
  const waiting = useApi<Page<StaffUser>>('/admin/users?pending=true&limit=1')
  const { busy, error: failed, run } = useAction()
  const [editing, setEditing] = useState<StaffUser | 'new' | null>(null)

  const refresh = () => {
    reload()
    waiting.reload()
  }

  /** Asks first, then POSTs. */
  const ask = (question: string, user: StaffUser, action: string) => {
    if (!window.confirm(question)) return
    void run(async () => {
      await api(`/admin/users/${user.id}/${action}`, { method: 'POST' })
      refresh()
    })
  }

  const toggle = (user: StaffUser) => {
    if (user.isActive && !window.confirm(`Disable ${user.fullName}? They are signed out straight away.`)) return
    void run(async () => {
      await api(`/admin/users/${user.id}/${user.isActive ? 'disable' : 'enable'}`, { method: 'PATCH' })
      reload()
    })
  }

  return (
    <>
      <PageHead title="Users & roles">
        <Button tone="primary" onClick={() => setEditing('new')}>
          Add a user
        </Button>
      </PageHead>
      <Alert>{failed?.message}</Alert>
      {waiting.data && waiting.data.total > 0 && filters.active !== 'WAITING_FOR_APPROVAL' && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-[#193174]/15 bg-[#193174]/5 px-3.5 py-2.5 text-sm text-[#193174]">
          Signups waiting for approval: {waiting.data.total}
          <Button onClick={() => setFilters({ role: '', active: 'WAITING_FOR_APPROVAL', page: 1 })}>Review</Button>
        </div>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <Filter label="Role" value={filters.role} options={ROLES} onChange={(role) => setFilters({ ...filters, role, page: 1 })} />
        <Filter label="Account" value={filters.active} options={Object.keys(ACCOUNT)} onChange={(active) => setFilters({ ...filters, active, page: 1 })} />
      </div>
      <Table head={['Name', 'Roles', 'Account', 'Added', 'Actions']} loading={loading} error={error} empty={!data?.items.length && 'No users match.'}>
        {data?.items.map((user) => (
          <tr key={user.id}>
            <td>
              <strong className="text-[#193174]">{user.fullName}</strong>
              <span className="block text-xs">{user.email}</span>
            </td>
            <td>{user.roles.map(label).join(', ')}</td>
            <td>
              {isPending(user) ? (
                <Badge value="PENDING">Waiting for approval</Badge>
              ) : (
                <Badge value={user.isActive ? 'APPROVED' : 'REJECTED'}>{user.isActive ? 'Active' : 'Disabled'}</Badge>
              )}
            </td>
            <td className="whitespace-nowrap">{dateOnly(user.createdAt)}</td>
            <td>
              <span className="flex gap-2">
                <Button onClick={() => setEditing(user)}>{isPending(user) ? 'Approve' : 'Change roles'}</Button>
                {isPending(user) && (
                  <Button tone="danger" disabled={busy} onClick={() => ask(`Decline ${user.fullName}? The request is deleted.`, user, 'decline')}>
                    Decline
                  </Button>
                )}
                {user.isActive && user.id !== me.id && (
                  <Button disabled={busy} onClick={() => ask(`Sign ${user.fullName} out on every device?`, user, 'revoke-sessions')}>
                    Sign out everywhere
                  </Button>
                )}
                {!isPending(user) && user.id !== me.id && (
                  <Button tone={user.isActive ? 'danger' : 'plain'} disabled={busy} onClick={() => toggle(user)}>
                    {user.isActive ? 'Disable' : 'Enable'}
                  </Button>
                )}
              </span>
            </td>
          </tr>
        ))}
      </Table>
      {data && <Pager {...data} onPage={(page) => setFilters({ ...filters, page })} />}
      {editing && <UserModal user={editing === 'new' ? null : editing} onDone={refresh} onClose={() => setEditing(null)} />}
    </>
  )
}
