import { BLOG_TYPES, type Content } from '@/lib/portal/types'

/** A link to a blog post that is live, in the language it was written in. */
export default function ViewPost({ content }: { content: Content }) {
  const live = content.versions.find((v) => v.id === content.publishedVersionId)
  if (!live || !(BLOG_TYPES as readonly string[]).includes(content.type)) return null
  return (
    <a
      href={`/${live.languageCode}/blog/${content.slug}`}
      target="_blank"
      rel="noopener"
      className="rounded-lg border border-[#193174]/20 bg-white px-3.5 py-2 text-sm font-semibold text-[#193174] hover:border-[#193174]/50"
    >
      View on the website
    </a>
  )
}
