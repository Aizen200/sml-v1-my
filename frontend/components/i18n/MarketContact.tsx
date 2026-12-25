'use client'

import { useMarket } from './MarketProvider'

/*
 * Contact details for the visitor's region. Client components because the
 * region is only known in the browser (see MarketProvider); the server renders
 * the default region's details, which the head office's fill in anyway.
 */

/** The footer's address block: postal address, phone, email. */
export function MarketAddress({ linkClassName }: { linkClassName?: string }) {
  const { contact } = useMarket()
  return (
    <address className="not-italic leading-[1.75]">
      {contact.address.map((line) => (
        <span key={line}>
          {line}
          <br />
        </span>
      ))}
      <br />
      <a href={contact.phoneHref} className={linkClassName}>{contact.phone}</a>
      <br />
      <a href={`mailto:${contact.email}`} className={linkClassName}>{contact.email}</a>
    </address>
  )
}

/** A call link showing the region's number. */
export function MarketPhoneLink({ className }: { className?: string }) {
  const { contact } = useMarket()
  return (
    <a href={contact.phoneHref} className={className}>
      {contact.phone}
    </a>
  )
}

/** A mailto link to the region's address, around whatever label is passed. */
export function MarketMailLink({ className, children }: { className?: string; children: React.ReactNode }) {
  const { contact } = useMarket()
  return (
    <a href={`mailto:${contact.email}`} className={className}>
      {children}
    </a>
  )
}
