'use client'

import { ArrowLeft } from '@/components/ui/icons'
import { Link } from '@/i18n/navigation'

/**
 * What a missing product or post shows. A client component, because reading the
 * language on the server in a not-found page would stop those pages being pre-built.
 */
export default function PageNotFound({ title, back, href }: { title: string; back: string; href: string }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#f7f5ef] py-24">
      <h1 className="text-2xl font-bold text-[#193174] mb-4">{title}</h1>
      <Link href={href} className="inline-flex items-center gap-2 text-sm font-bold text-[#43791f]">
        <ArrowLeft size={16} /> {back}
      </Link>
    </div>
  )
}
