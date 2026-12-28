/** What the backend's staff routes answer with — see backend/src/routes. */

import type { ProductCategory } from '@/data/products'

export type Role = 'ADMIN' | 'BLOG_MANAGER' | 'PRODUCT_MANAGER'
export const CONTENT_TYPES = ['PRODUCT', 'CROP', 'SOLUTION', 'INNOVATION', 'STORY', 'NEWS', 'PAGE'] as const
/** what an admin can start: products are edited on their own page instead */
export const NEW_CONTENT_TYPES = ['CROP', 'SOLUTION', 'INNOVATION', 'STORY', 'NEWS', 'PAGE'] as const
export const BLOG_TYPES = ['STORY', 'NEWS'] as const
/** these have technical details as well as text */
const TECHNICAL_TYPES = ['PRODUCT', 'CROP', 'SOLUTION'] as const
export const CONTENT_STATUSES = ['DRAFT', 'SUBMITTED', 'APPROVED', 'PUBLISHED', 'REJECTED'] as const
export const DOCUMENT_TYPES = ['LABEL', 'SDS', 'DATA_SHEET', 'CERTIFICATION', 'MODEL_3D', 'IMAGE', 'PDF'] as const
export const LEAD_TYPES = ['ENQUIRY', 'PARTNER', 'CAREER', 'NEWSLETTER'] as const
export const LEAD_STATUSES = ['NEW', 'IN_PROGRESS', 'CONTACTED', 'CLOSED'] as const
export type ContentType = (typeof CONTENT_TYPES)[number]
export type ContentStatus = (typeof CONTENT_STATUSES)[number]
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const hasTechnicalDetails = (type: ContentType) => (TECHNICAL_TYPES as readonly string[]).includes(type)

export interface Page<T> {
  items: T[]
  page: number
  limit: number
  total: number
}

interface Person {
  id: string
  fullName: string
}

export interface Me {
  id: string
  email: string
  fullName: string
  roles: Role[]
}

export interface StaffUser extends Me {
  isActive: boolean
  createdAt: string
}

export interface Approval {
  id: string
  requiredRole: Role
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  comment: string | null
  createdAt: string
  decidedAt: string | null
  reviewer: Person | null
}

export interface TextPayload {
  summary?: string
  storyBody?: string
  heroImageKey?: string
  galleryKeys?: string[]
  seoTitle?: string
  seoDescription?: string
  blocks?: Record<string, unknown>[]
}

export interface TechnicalPayload {
  activeIngredients?: string[]
  dose?: string
  applicationMethod?: string
  targetCrops?: string[]
  targetProblems?: string[]
  safetyNotes?: string
  trialResults?: string
}

export interface VersionSummary {
  id: string
  versionNumber: number
  languageCode: string
  title: string
  publishedAt: string | null
  createdAt: string
  createdBy: Person
}

export interface Version extends VersionSummary {
  payload: TextPayload & TechnicalPayload
  approvals: Approval[]
}

interface ContentBase {
  id: string
  type: ContentType
  slug: string
  status: ContentStatus
  publishedVersionId: string | null
  scheduledPublishAt: string | null
  scheduledVersionId: string | null
  updatedAt: string
}

export interface ContentRow extends ContentBase {
  latestVersion: VersionSummary | null
}

export interface Content extends ContentBase {
  versions: Version[]
  documents: Pick<StaffDocument, 'id' | 'type' | 'title' | 'version' | 'expiryDate'>[]
}

export interface StaffProduct {
  id: string
  slug: string
  name: string
  categories: ProductCategory[]
  imageUrl: string
  note: string
  composition: string
  packs: string[]
  benefits: string[]
  isPublished: boolean
  updatedAt: string
}

export interface StaffDocument {
  id: string
  title: string
  type: string
  version: number
  /** null when it never expires */
  expiryDate: string | null
  uploadedBy: Person
  content: { id: string; slug: string; type: ContentType }[]
}

export interface Lead {
  id: string
  type: string
  status: LeadStatus
  name: string
  email: string
  phone: string | null
  company: string | null
  message: string | null
  createdAt: string
}

export interface AuditLog {
  id: string
  action: string
  targetTable: string
  targetId: string
  oldData: unknown
  newData: unknown
  ipAddress: string | null
  createdAt: string
  actor: Person & { email: string }
}

export interface Notification {
  id: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}
