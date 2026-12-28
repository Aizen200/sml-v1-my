import ContentList from '@/components/portal/ContentList'
import { PageHead } from '@/components/portal/ui'
import { AGRONOMY_TYPES } from '@/lib/portal/types'

export default function AgronomyContentPage() {
  return (
    <>
      <PageHead title="Products, crops & solutions" />
      <ContentList api="/agronomy/content" base="/portal/agronomy/content" types={AGRONOMY_TYPES} />
    </>
  )
}
