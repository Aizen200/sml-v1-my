import { CONTACT } from '@/data/site'
import { WhatsApp } from '@/components/ui/icons'
import type { Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionaries'
import styles from './WhatsAppButton.module.css'

export default async function WhatsAppButton({ lang }: { lang: Locale }) {
  const label = (await getDictionary(lang)).whatsapp
  return (
    <a
      href={CONTACT.whatsapp}
      className={styles.wa}
      target="_blank"
      rel="noopener"
      aria-label={label}
    >
      <WhatsApp />
    </a>
  )
}
