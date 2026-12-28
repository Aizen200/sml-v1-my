'use client'

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'

/** The few pieces every portal page is built from. */

const words = (value: string) => value.toLowerCase().replace(/[_.]/g, ' ')
/** BRAND_MARKETING → Brand marketing */
const NAMES: Record<string, string> = { SDS: 'Safety data sheet', PDF: 'PDF', MODEL_3D: '3D model', PAGE: 'Homepage & banners' }
export const label = (value: string) =>
  NAMES[value] ?? words(value).replace(/^./, (first) => first.toUpperCase())

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
export const dateOnly = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const INPUT =
  'w-full rounded-lg border border-[#193174]/20 bg-white px-3 py-2 text-sm text-[#193174] outline-none ' +
  'focus:border-[#43791f] focus:ring-2 focus:ring-[#43791f]/20 disabled:bg-[#193174]/5'

const BUTTON = {
  primary: 'bg-[#43791f] text-white hover:bg-[#365f1a]',
  plain: 'border border-[#193174]/20 bg-white text-[#193174] hover:border-[#193174]/50',
  danger: 'border border-[#b3261e]/40 bg-white text-[#b3261e] hover:bg-[#b3261e]/5',
}

export function Button({
  tone = 'plain',
  className = '',
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof BUTTON }) {
  return (
    <button
      type={type}
      className={`cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON[tone]} ${className}`}
      {...rest}
    />
  )
}

const BADGE: Record<string, string> = {
  PUBLISHED: 'bg-[#43791f]/12 text-[#365f1a]',
  APPROVED: 'bg-[#43791f]/12 text-[#365f1a]',
  AGRONOMY_APPROVED: 'bg-[#43791f]/12 text-[#365f1a]',
  SUBMITTED: 'bg-[#8a5a00]/12 text-[#7a5000]',
  PENDING: 'bg-[#8a5a00]/12 text-[#7a5000]',
  NEW: 'bg-[#8a5a00]/12 text-[#7a5000]',
  REJECTED: 'bg-[#b3261e]/10 text-[#b3261e]',
}

export function Badge({ value, children }: { value: string; children?: ReactNode }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE[value] ?? 'bg-[#193174]/8 text-[#193174]'}`}
    >
      {children ?? label(value)}
    </span>
  )
}

export function PageHead({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="m-0 text-2xl font-bold">{title}</h1>
        {note && <p className="m-0 mt-1 text-sm">{note}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  )
}

export function Card({ title, children, actions }: { title?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 rounded-xl border border-[#193174]/12 bg-white p-5">
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-base font-bold">{title}</h2>
          {actions}
        </div>
      )}
      {children}
    </div>
  )
}

export function Alert({ children, tone = 'error' }: { children: ReactNode; tone?: 'error' | 'info' }) {
  if (!children) return null
  const colors = tone === 'error' ? 'border-[#b3261e]/30 bg-[#b3261e]/5 text-[#b3261e]' : 'border-[#193174]/15 bg-[#193174]/5 text-[#193174]'
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`m-0 mb-4 rounded-lg border px-3.5 py-2.5 text-sm ${colors}`}>
      {children}
    </p>
  )
}

export function Field({
  label: text,
  hint,
  error,
  children,
}: {
  label: string
  hint?: string
  error?: string[]
  children: ReactNode
}) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-semibold text-[#193174]">{text}</span>
      {children}
      {hint && <span className="mt-1 block text-xs">{hint}</span>}
      {error && <span className="mt-1 block text-xs font-semibold text-[#b3261e]">{error.join('. ')}</span>}
    </label>
  )
}

export function Filter({
  label: text,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <label className="text-xs font-semibold text-[#193174]">
      {text}
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${INPUT} mt-1 min-w-36 cursor-pointer font-normal`}>
        <option value="">All</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {label(option)}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Table({
  head,
  children,
  empty,
  loading,
  error,
}: {
  head: string[]
  children: ReactNode
  /** shown instead of rows when there are none */
  empty: string | false
  loading: boolean
  error?: string
}) {
  if (error) return <Alert>{error}</Alert>
  return (
    <div className={`overflow-x-auto rounded-xl border border-[#193174]/12 bg-white transition-opacity ${loading ? 'opacity-60' : ''}`} aria-busy={loading}>
      <table className="w-full border-collapse text-left text-sm [&_td]:border-t [&_td]:border-[#193174]/8 [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:whitespace-nowrap [&_th]:px-4 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-[#193174]">
        <thead className="bg-[#193174]/4">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {empty !== false ? (
            <tr>
              <td colSpan={head.length} className="py-10! text-center">
                {loading ? 'Loading…' : empty}
              </td>
            </tr>
          ) : (
            children
          )}
        </tbody>
      </table>
    </div>
  )
}

export function Pager({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage: (page: number) => void }) {
  if (total === 0) return null
  const last = Math.max(1, Math.ceil(total / limit))
  return (
    <div className="mt-3 flex items-center justify-between text-sm">
      <span>
        {total} in total · page {page} of {last}
      </span>
      <span className="flex gap-2">
        <Button disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button disabled={page >= last} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </span>
    </div>
  )
}

/** A native modal dialog: the browser handles focus, Escape and the backdrop. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(100%-2rem,480px)] rounded-xl bg-white p-6 text-[#193174]/80 shadow-2xl backdrop:bg-[#0d1a3a]/50"
    >
      <h2 className="m-0 mb-4 text-lg font-bold">{title}</h2>
      {children}
    </dialog>
  )
}
