import Link from 'next/link'

import ContentList from '@/components/portal/ContentList'
import { PageHead } from '@/components/portal/ui'
import { CONTENT_TYPES } from '@/lib/portal/types'

export default function AdminContentPage() {
  return (
    <>
      <PageHead title="Content & publishing" note="Publish, take down or delete from here, or open an item to edit, schedule or reject it.">
        <Link href="/portal/admin/content/new" className="rounded-lg bg-[#43791f] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#365f1a]">
          New draft
        </Link>
      </PageHead>
      <ContentList api="/admin/content" base="/portal/admin/content" types={CONTENT_TYPES} manage />
    </>
  )
}
