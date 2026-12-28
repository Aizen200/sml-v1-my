import Link from 'next/link'

import ContentList from '@/components/portal/ContentList'
import { PageHead } from '@/components/portal/ui'
import { CONTENT_TYPES } from '@/lib/portal/types'

export default function MarketingPage() {
  return (
    <>
      <PageHead title="Content">
        <Link href="/portal/marketing/new" className="rounded-lg bg-[#43791f] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#365f1a]">
          New draft
        </Link>
      </PageHead>
      <ContentList api="/marketing/content" base="/portal/marketing" types={CONTENT_TYPES} />
    </>
  )
}
