import Link from 'next/link'

import ContentList from '@/components/portal/ContentList'
import { PageHead } from '@/components/portal/ui'
import { BLOG_TYPES } from '@/lib/portal/types'

export default function BlogPage() {
  return (
    <>
      <PageHead title="Blog" note="Write a post, then submit it. An admin publishes it to the website's blog.">
        <Link href="/portal/blog/new" className="rounded-lg bg-[#43791f] px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#365f1a]">
          New post
        </Link>
      </PageHead>
      <ContentList api="/blog/content" base="/portal/blog" types={BLOG_TYPES} />
    </>
  )
}
