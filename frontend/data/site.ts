/**
 * Page content.
 *
 * Everything the static build repeated by hand — nav items, stat cards, the six
 * divisions, the FAQ, footer columns — lives here as data so the section
 * components stay markup-only and copy changes never touch JSX.
 *
 * Visible copy for the live sections has moved to messages/, one JSON
 * file per language; what stays here is what does not change with language —
 * links, images, icons and figures. The hidden sections (Recognition, Gallery)
 * and the unused shelves still carry English copy inline.
 */

import type { IconName } from '@/components/ui/icons'
import type { FamilyId } from '@/data/products'

export const BROCHURE_URL =
  'https://sml-ltd.com/wp-content/uploads/2026/07/SML-Brochure-2026.pdf'

export const CONTACT = {
  phone: '+91 22 4345 2222',
  phoneHref: 'tel:+912243452222',
  email: 'sml@sml-ltd.com',
  whatsapp: 'https://wa.me/912243452222',
  address: [
    '404/405, 604/605, 349,',
    'Business Point, Western Express Highway,',
    'Andheri (E), Mumbai 400069',
  ],
} as const

/* ------------------------------------------------------------------ header */

/** `key` names the label in the messages' `header.nav`; a `#` link is a homepage section */
export const NAV_LINKS = [
  { href: '#about', key: 'about' },
  { href: '#business', key: 'business' },
  { href: '#solutions', key: 'solutions' },
  // { href: '#trust', key: 'accreditation' },  — section is hidden for now
  { href: '/blog', key: 'blog' },
  { href: '#contact', key: 'contact' },
] as const

/* -------------------------------------------------------------------- hero */

export const HERO = {
  /* the space in the filename is percent-encoded so the URL stays valid */
  image: '/new%20hero.png',
} as const

/* ----------------------------------------------------------------- why sml */

/** title and body come from the messages' `why.cards`, keyed by `family` */
export interface WhyCard {
  icon: IconName
  tone: 'green' | 'navy'
  /** sits behind the copy as a soft watermark — see WhySml */
  img: string
  /**
   * The `PRODUCT_FAMILIES` id this card stands for. The card links to `#<family>`,
   * which is the id of that range's chip in Our Solutions — so the click scrolls
   * down to the section and opens the range in one go. Must stay in step with
   * the family ids in data/products.
   */
  family: FamilyId
}

export const WHY_CARDS: WhyCard[] = [
  {
    icon: 'flask',
    tone: 'green',
    img: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=700&q=65',
    family: 'crop-nutrition',
  },
  {
    icon: 'shield',
    tone: 'navy',
    img: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=700&q=65',
    family: 'crop-protection',
  },
  {
    icon: 'bug',
    tone: 'green',
    img: 'https://images.unsplash.com/photo-1536657464919-892534f60d6e?auto=format&fit=crop&w=700&q=65',
    family: 'other-insecticides',
  },
  {
    icon: 'sprout',
    tone: 'navy',
    img: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=700&q=65',
    family: 'pgr',
  },
  {
    icon: 'leaf',
    tone: 'green',
    img: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=700&q=65',
    family: 'biologicals',
  },
]

/* ---------------------------------------------------------------- presence */

export interface PresenceStat {
  /** count-up target */
  count: number
  suffix: string
  icon: IconName
}

/** captions are the messages' `presence.stats`, in this order */
export const PRESENCE_STATS: PresenceStat[] = [
  { count: 6, suffix: '+', icon: 'factory' },
  { count: 80, suffix: '+', icon: 'globe' },
  { count: 250, suffix: '+', icon: 'package' },
  { count: 550, suffix: '+', icon: 'lightbulb' },
  { count: 10000, suffix: '+', icon: 'users' },
  { count: 10, suffix: 'M+', icon: 'sprout' },
]

/* --------------------------------------------------------------- solutions */

export interface CategoryTile {
  href: string
  label: string
  count: number
  img: string
}

export const CATEGORY_TILES: CategoryTile[] = [
  {
    href: '/#solutions',
    label: 'Fertiliser',
    count: 7,
    img: 'https://sml-ltd.com/wp-content/uploads/2024/02/fertis-wg.png',
  },
  {
    href: '/#solutions',
    label: 'Fungicide',
    count: 22,
    img: 'https://sml-ltd.com/wp-content/uploads/2025/02/bulton.png',
  },
  {
    href: '/#solutions',
    label: 'Insecticide',
    count: 24,
    img: 'https://sml-ltd.com/wp-content/uploads/2025/02/imara.png',
  },
  {
    href: '/#solutions',
    label: 'Herbicide',
    count: 15,
    img: 'https://sml-ltd.com/wp-content/uploads/2025/02/pendisul.png',
  },
  {
    href: '/#solutions',
    label: 'PGR',
    count: 2,
    img: 'https://sml-ltd.com/wp-content/uploads/2026/02/mahawet.jpg',
  },
]

export interface FeaturedProduct {
  name: string
  tag: string
  note: string
  img: string
}

/** A short curated shelf — the full catalogue lives in `data/products.ts`. */
export const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    name: 'Cosavet-DF',
    tag: 'Fungicide',
    note: 'Sulphur based · flagship',
    img: 'https://sml-ltd.com/wp-content/uploads/2024/02/cosavet-300x300.jpg',
  },
  {
    name: 'Emerald Z+',
    tag: 'Crop Nutrition',
    note: 'Balanced micronutrient blend',
    img: 'https://sml-ltd.com/wp-content/uploads/2024/02/emerald-z-sml.png',
  },
  {
    name: 'Rootiva',
    tag: 'Biological',
    note: 'Mycorrhizal biofertiliser',
    img: 'https://sml-ltd.com/wp-content/uploads/2025/10/rootiva-300x300.jpg',
  },
  {
    name: 'Gibbrasul',
    tag: 'PGR',
    note: 'Gibberellic acid based',
    img: 'https://sml-ltd.com/wp-content/uploads/2024/02/gibbrASUL-2-300x300.jpg',
  },
]

/* ------------------------------------------------------------------ mantra */

export interface MantraPart {
  icon: IconName
  tone: 'green' | 'navy'
}

/**
 * The mantra is a two-word compound, so the card takes it apart a word at a
 * time. The words and their copy are the messages' `mantra.parts`, in this order.
 */
export const MANTRA = {
  art: 'https://sml-ltd.com/wp-content/uploads/2024/10/MORE-FROM-LESS-1.png',
  parts: [
    { icon: 'sprout', tone: 'green' },
    { icon: 'droplet', tone: 'navy' },
  ] satisfies MantraPart[],
} as const

/* --------------------------------------------------------------- divisions */

/* The six divisions are pure copy, so they live whole in the messages'
   `divisions.items`. */

/* -------------------------------------------------------------- recognition */

export interface Award {
  year: string
  title: string
  detail: string
}

export const AWARDS: Award[] = [
  { year: '2024', title: 'CII Industrial Innovation Awards', detail: 'Top 75 Innovative Companies' },
  { year: '2023', title: 'FICCI Sustainable Agriculture Award', detail: 'Decarbonization in Agriculture' },
  { year: '2023', title: 'Hurun India Stars of Mumbai', detail: 'Business leadership recognition' },
  { year: '2023', title: 'Hurun India Most Respected Entrepreneur', detail: 'Entrepreneurial excellence' },
  { year: '2021', title: 'FICCI Sustainable Agriculture Award', detail: 'Sustainable agriculture practice' },
  { year: '2021', title: 'Ray Consulting ABSA Lifetime Achievement', detail: 'Lifetime contribution to the sector' },
]

export interface Certification {
  title: string
  body: string
}

export const CERTIFICATIONS: Certification[] = [
  {
    title: 'GLP Compliance Certificate',
    body: 'for Good Laboratory Practice, covering data integrity in regulatory testing.',
  },
  {
    title: 'NABL accredited laboratories',
    body: 'supporting regulatory data generation for every market.',
  },
  {
    title: 'Letter from NGCMA',
    body: 'supporting our GLP certification status.',
  },
  {
    title: '550+ global patents',
    body: 'protecting formulations across our international markets.',
  },
]

/* ----------------------------------------------------------------- gallery */

export interface GalleryShot {
  img: string
  alt: string
  /** short label, revealed over the image on hover */
  caption: string
}

/** Eight frames, laid out four across — see `Gallery.module.css`. */
export const GALLERY_SHOTS: GalleryShot[] = [
  {
    img: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=900&q=70',
    alt: 'A farmer preparing a paddy field with a tractor',
    caption: 'In the field with growers',
  },
  {
    img: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=70',
    alt: 'Young maize seedlings emerging from dark soil',
    caption: 'Early crop vigour',
  },
  {
    img: 'https://sml-ltd.com/wp-content/uploads/2024/10/sml-banner1-1.jpg',
    alt: 'A researcher examining a plant sample under a microscope',
    caption: 'GLP & NABL laboratories',
  },
  {
    img: 'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=900&q=70',
    alt: 'Seedlings growing in a tray of nursery pots',
    caption: 'Formulation trials',
  },
  {
    img: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?auto=format&fit=crop&w=900&q=70',
    alt: 'Rows of a healthy crop stretching to the horizon at sunset',
    caption: 'Nutrition at field scale',
  },
  {
    img: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=900&q=70',
    alt: 'Hands transplanting seedlings in a nursery tray',
    caption: 'Biologicals & soil health',
  },
  {
    img: 'https://images.unsplash.com/photo-1594771804886-a933bb2d609b?auto=format&fit=crop&w=900&q=70',
    alt: 'A tractor baling straw in a harvested field',
    caption: 'Season after season',
  },
  {
    img: 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=70',
    alt: 'Freshly harvested vegetables gathered in baskets',
    caption: 'More from less, harvested',
  },
]

/* --------------------------------------------------------------------- faq */

/* The questions and answers are pure copy, so they live whole in the
   messages' `faq.items`. */

/* ------------------------------------------------------------------ footer */

/** each label is the messages' `footer.columns[column][key]` */
export interface FooterColumn {
  column: 'about' | 'solutions'
  links: { href: string; key: string; external?: boolean }[]
}

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    column: 'about',
    links: [
      { href: '/#about', key: 'purpose' },
      { href: '/#business', key: 'business' },
      { href: 'https://sml-ltd.com/career/', key: 'careers', external: true },
      { href: '/blog', key: 'blog' },
    ],
  },
  {
    column: 'solutions',
    links: [
      { href: '/#solutions', key: 'nutrition' },
      { href: '/#solutions', key: 'insecticides' },
      { href: '/#solutions', key: 'fungicides' },
      { href: '/#solutions', key: 'herbicides' },
      { href: '/#solutions', key: 'biologicals' },
      { href: '/#solutions', key: 'pgr' },
    ],
  },
]

/* the accounts linked from the footer of sml-ltd.com — several still sit
   under the former Sulphur Mills name, which is why the handles vary */
export const SOCIALS = [
  { label: 'Facebook', href: 'https://www.facebook.com/sulphurmillslimited/', icon: 'facebook' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/sulphur-mills-ltd-1960/', icon: 'linkedin' },
  { label: 'YouTube', href: 'https://www.youtube.com/channel/UCYjbHn5oPL9QQlN4FHW76Dg', icon: 'youtube' },
  { label: 'Instagram', href: 'https://www.instagram.com/sml_ltd/', icon: 'instagram' },
] as const
