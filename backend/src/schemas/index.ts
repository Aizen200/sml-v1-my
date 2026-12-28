import { z } from 'zod'

/**
 * What the staff routes accept. Each schema covers `{ params, query, body }`
 * and is applied by parseRequest() in src/lib/validate.ts.
 */

// ---------- shared ----------

export const roleEnum = z.enum(['ADMIN', 'BRAND_MARKETING', 'AGRONOMY'])
export const contentTypeEnum = z.enum(['PRODUCT', 'CROP', 'SOLUTION', 'INNOVATION', 'STORY', 'NEWS', 'PAGE'])
/** the types that carry technical claims, so agronomy must approve them */
export const agronomyTypeEnum = z.enum(['PRODUCT', 'CROP', 'SOLUTION'])
export const contentStatusEnum = z.enum(['DRAFT', 'SUBMITTED', 'AGRONOMY_APPROVED', 'PUBLISHED', 'REJECTED'])
export const approvalDecisionEnum = z.enum(['PENDING', 'APPROVED', 'REJECTED'])
export const leadTypeEnum = z.enum(['ENQUIRY', 'PARTNER', 'CAREER', 'NEWSLETTER'])
export const leadStatusEnum = z.enum(['NEW', 'IN_PROGRESS', 'CONTACTED', 'CLOSED'])

const uuid = z.string().uuid()

export const paginationQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).max(100_000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
})
const pagination = paginationQuerySchema.shape.query

export const idParamSchema = z.object({
  params: z.object({ id: uuid }),
})

const contentFilters = pagination.extend({
  type: contentTypeEnum.optional(),
  status: contentStatusEnum.optional(),
})
export const listContentSchema = z.object({ query: contentFilters })

// ---------- payloads: which fields each role may write ----------

export const marketingPayloadSchema = z
  .object({
    summary: z.string().max(500).optional(),
    storyBody: z.string().optional(),
    heroImageKey: z.string().optional(),
    galleryKeys: z.array(z.string()).optional(),
    seoTitle: z.string().max(70).optional(),
    seoDescription: z.string().max(160).optional(),
    blocks: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .strict()

export const agronomyPayloadSchema = z
  .object({
    activeIngredients: z.array(z.string()).optional(),
    dose: z.string().max(300).optional(),
    applicationMethod: z.string().max(500).optional(),
    targetCrops: z.array(z.string()).optional(),
    targetProblems: z.array(z.string()).optional(),
    safetyNotes: z.string().max(1000).optional(),
    trialResults: z.string().optional(),
  })
  .strict()

/** an admin may write both halves */
export const adminPayloadSchema = marketingPayloadSchema.extend(agronomyPayloadSchema.shape).strict()

// ---------- signing in (/api/auth) ----------

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1).max(200),
  }),
})

/** no roles here: whoever approves the request chooses them */
export const signupSchema = z.object({
  body: z.object({
    email: z.string().email().max(254),
    password: z.string().min(8).max(200),
    fullName: z.string().trim().min(2).max(100),
  }),
})

// ---------- ADMIN (/api/admin) ----------

export const listUsersSchema = z.object({
  query: pagination.extend({
    role: roleEnum.optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
    /** signups nobody has decided on yet */
    pending: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  }),
})

export const createUserSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8).max(200),
    fullName: z.string().trim().min(2).max(100),
    roles: z.array(roleEnum).min(1),
  }),
})

export const updateUserRolesSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    roles: z.array(roleEnum).min(1),
  }),
})

/** approving a signup gives it its roles, so it takes the same body */
export const approveSignupSchema = updateUserRolesSchema

export const publishContentSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    versionId: uuid,
  }),
})

/** rolling back names the version to return to, the same way publishing does */
export const rollbackContentSchema = publishContentSchema

export const scheduleContentSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    versionId: uuid,
    scheduledPublishAt: z.string().datetime(),
  }),
})

export const rejectContentSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    comment: z.string().trim().min(5).max(1000),
  }),
})

export const documentTypeEnum = z.enum(['LABEL', 'SDS', 'DATA_SHEET', 'CERTIFICATION', 'MODEL_3D', 'IMAGE', 'PDF'])

/** the file types accepted as documents, and the extension each is stored with */
export const DOCUMENT_FILE_TYPES = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'model/gltf-binary': 'glb',
  'model/vnd.usdz+zip': 'usdz',
} as const
export type DocumentFileType = keyof typeof DOCUMENT_FILE_TYPES

const expiryDate = z.iso
  .date()
  .transform((day) => new Date(day))
  .nullable()

export const listDocumentsSchema = z.object({
  query: pagination.extend({ type: documentTypeEnum.optional() }),
})

export const presignDocumentSchema = z.object({
  body: z.object({
    mimeType: z.enum(Object.keys(DOCUMENT_FILE_TYPES) as [DocumentFileType, ...DocumentFileType[]]),
    sizeBytes: z
      .number()
      .int()
      .positive()
      .max(50 * 1024 * 1024, 'Documents can be up to 50 MB'),
  }),
})

const documentKey = z.string().regex(/^documents\/\d{4}\/[0-9a-f-]{36}\.[a-z]+$/, 'Upload the file first')

export const createDocumentSchema = z.object({
  body: z.object({
    type: documentTypeEnum,
    title: z.string().trim().min(2).max(150),
    s3Key: documentKey,
    expiryDate: expiryDate.default(null),
    /** attaches it straight away */
    contentItemId: uuid.optional(),
  }),
})

/** a new file for the same document; its type and title carry over */
export const replaceDocumentSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({ s3Key: documentKey, expiryDate: expiryDate.default(null) }),
})

export const updateDocumentSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    expiryDate: expiryDate.optional(),
  }),
})

export const contentDocumentSchema = z.object({
  params: z.object({ id: uuid, documentId: uuid }),
})

export const expiringDocumentsSchema = z.object({
  query: z.object({
    days: z.coerce.number().int().min(0).max(3650).default(30),
  }),
})

export const listLeadsSchema = z.object({
  query: pagination.extend({
    type: leadTypeEnum.optional(),
    status: leadStatusEnum.optional(),
  }),
})

export const updateLeadStatusSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    status: leadStatusEnum,
  }),
})

export const listAuditLogsSchema = z.object({
  query: pagination.extend({
    actorId: uuid.optional(),
    action: z.string().max(60).optional(),
    targetTable: z.string().max(60).optional(),
    /** from this moment… */
    from: z.string().datetime({ offset: true }).optional(),
    /** …up to, but not including, this one */
    to: z.string().datetime({ offset: true }).optional(),
  }),
})

// ---------- BRAND_MARKETING (/api/marketing) ----------

export const createDraftSchema = z.object({
  body: z.object({
    type: contentTypeEnum,
    slug: z
      .string()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9-]+$/, 'Use lower-case letters, numbers and hyphens'),
    languageCode: z.string().default('en'),
    title: z.string().trim().min(2).max(150),
    payload: marketingPayloadSchema,
  }),
})

export const updateMarketingVersionSchema = z.object({
  params: z.object({ id: uuid, versionId: uuid }),
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    payload: marketingPayloadSchema,
  }),
})

/** the same two requests from an admin, who may fill in the technical fields too */
export const createAdminDraftSchema = z.object({
  body: createDraftSchema.shape.body.extend({ payload: adminPayloadSchema }),
})
export const updateAdminVersionSchema = z.object({
  params: updateMarketingVersionSchema.shape.params,
  body: updateMarketingVersionSchema.shape.body.extend({ payload: adminPayloadSchema }),
})

export const createVersionSchema = z.object({
  params: z.object({ id: uuid }),
  body: z
    .object({
      /** which version to copy; the newest one if left out */
      fromVersionId: uuid.optional(),
      /** the copied version's language if left out */
      languageCode: z.string().optional(),
    })
    .prefault({}),
})

export const submitContentSchema = z.object({
  params: z.object({ id: uuid }),
  body: z.object({
    versionId: uuid,
    comment: z.string().max(500).optional(),
  }),
})

/** the image types accepted, and the extension each is stored with */
export const IMAGE_TYPES = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
} as const

export const presignSchema = z.object({
  body: z.object({
    mimeType: z.enum(Object.keys(IMAGE_TYPES) as [keyof typeof IMAGE_TYPES, ...(keyof typeof IMAGE_TYPES)[]]),
    sizeBytes: z
      .number()
      .int()
      .positive()
      .max(10 * 1024 * 1024, 'Images can be up to 10 MB'),
  }),
})

// ---------- AGRONOMY (/api/agronomy) ----------

export const listQueueSchema = z.object({
  query: pagination.extend({ status: approvalDecisionEnum.default('PENDING') }),
})

export const listAgronomyContentSchema = z.object({
  query: contentFilters.extend({ type: agronomyTypeEnum.optional() }),
})

export const updateAgronomyVersionSchema = z.object({
  params: z.object({ id: uuid, versionId: uuid }),
  body: z.object({
    payload: agronomyPayloadSchema,
  }),
})

export const approveRequestSchema = z.object({
  params: z.object({ approvalId: uuid }),
  body: z
    .object({
      comment: z.string().max(500).optional(),
    })
    .prefault({}),
})

export const rejectRequestSchema = z.object({
  params: z.object({ approvalId: uuid }),
  body: z.object({
    comment: z.string().trim().min(5).max(1000),
  }),
})
