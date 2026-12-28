import 'server-only'
import { hasLocale } from 'next-intl'
import { cache } from 'react'

import { routing, type Locale } from '@/i18n/routing'
import { API_URL } from '@/lib/api'
import { LOCALE_META } from '@/lib/i18n/config'
import { getJson, keepPageIfLive } from '@/lib/i18n/remote'

export interface PostSummary {
  type: 'STORY' | 'NEWS'
  slug: string
  /** the one language it is written in */
  language: Locale
  title: string
  summary: string
  /** picture address, or empty */
  image: string
  publishedAt: string | null
}

export interface Post extends PostSummary {
  body: string
  gallery: string[]
  seoTitle: string
  seoDescription: string
}

/** Uploaded pictures come as a path on the backend. */
const picture = (address: string) => (address.startsWith('/') ? `${API_URL}${address}` : address)

const known = (post: PostSummary) => hasLocale(routing.locales, post.language)

/** Every published post, newest first. */
const getPosts = cache(async (): Promise<PostSummary[]> => {
  const data = await getJson<{ posts?: PostSummary[] }>('/api/posts', 'posts')
  if (!Array.isArray(data?.posts)) {
    keepPageIfLive('The blog')
    return []
  }
  return data.posts.filter(known).map((post) => ({ ...post, image: picture(post.image) }))
})

/** A post is in one language only, so each language lists its own posts and the English ones. */
export const getPostsFor = async (locale: Locale): Promise<PostSummary[]> =>
  (await getPosts()).filter((post) => post.language === locale || post.language === routing.defaultLocale)

/** One post, or null when there is none at this address. */
export const getPost = cache(async (slug: string): Promise<Post | null> => {
  // the list tells a post that doesn't exist from a backend that doesn't answer
  if (!(await getPosts()).some((post) => post.slug === slug)) return null
  const data = await getJson<{ post?: Post }>(`/api/posts/${encodeURIComponent(slug)}`, 'posts')
  if (!data?.post) {
    keepPageIfLive('The post')
    return null
  }
  return { ...data.post, image: picture(data.post.image), gallery: data.post.gallery.map(picture) }
})

/** The date as the reader's language writes it. */
export const postDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(LOCALE_META[locale].tag, { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date(iso))
