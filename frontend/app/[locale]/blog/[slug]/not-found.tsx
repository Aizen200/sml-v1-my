'use client'

import { useTranslations } from 'next-intl'

import PageNotFound from '@/components/ui/PageNotFound'

export default function PostNotFound() {
  const t = useTranslations('blog')
  return <PageNotFound title={t('notFound')} back={t('back')} href="/blog" />
}
