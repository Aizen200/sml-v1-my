'use client'

import { useTranslations } from 'next-intl'

import PageNotFound from '@/components/ui/PageNotFound'

export default function ProductNotFound() {
  const t = useTranslations('product')
  return <PageNotFound title={t('notFound')} back={t('backToTheCatalogue')} href="/products" />
}
