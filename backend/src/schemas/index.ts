import { z } from 'zod'

/**
 * What the staff routes accept. Each schema covers `{ params, query, body }`
 * and is applied by parseRequest() in src/lib/validate.ts.
 */

// ---------- shared ----------

export const roleEnum = z.enum(['ADMIN', 'BLOG_MANAGER', 'PRODUCT_MANAGER'])
export const contentTypeEnum = z.enum(['PRODUCT', 'CROP', 'SOLUTION', 'INNOVATION', 'STORY', 'NEWS', 'PAGE'])
/** what the blog manager looks after */
export const blogTypeEnum = z.enum(['STORY', 'NEWS'])
export const contentStatusEnum = z.enum(['DRAFT', 'SUBMITTED', 'APPROVED', 'PUBLISHED', 'REJECTED'])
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

// ---------- payloads ----------

/** where an uploaded picture is kept — see presignImage() in src/lib/media.ts */
export const IMAGE_KEY = /^content\/\d{4}\/[0-9a-f-]{36}\.(jpg|png|webp|avif)$/
/** an uploaded picture, or the address of one elsewhere */
const pictureRef = z.union(
  [z.string().regex(IMAGE_KEY), z.url({ protocol: /^https$/ }).max(500)],
  'Use a full address starting with https://',
)

export const textPayloadSchema = z
  .object({
    summary: z.string().max(500).optional(),
    storyBody: z.string().optional(),
    heroImageKey: z.union([z.literal(''), pictureRef], 'Use a full address starting with https://').optional(),
    galleryKeys: z.array(pictureRef).max(30).optional(),
    seoTitle: z.string().max(70).optional(),
    seoDescription: z.string().max(160).optional(),
    blocks: z.array(z.record(z.string(), z.unknown())).optional(),
  })
  .strict()

export const technicalPayloadSchema = z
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

/** both halves, for the types that have technical details */
export const adminPayloadSchema = textPayloadSchema.extend(technicalPayloadSchema.shape).strict()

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

// ---------- BLOG_MANAGER (/api/blog) ----------

export const listBlogSchema = z.object({
  query: contentFilters.extend({ type: blogTypeEnum.optional() }),
})


export const createBlogDraftSchema = z.object({
  body: z.object({
    type: blogTypeEnum,
    slug: z
      .string()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9-]+$/, 'Use lower-case letters, numbers and hyphens'),
    languageCode: z.string().default('en'),
    title: z.string().trim().min(2).max(150),
    payload: textPayloadSchema,
  }),
})

export const updateBlogVersionSchema = z.object({
  params: z.object({ id: uuid, versionId: uuid }),
  body: z.object({
    title: z.string().trim().min(2).max(150).optional(),
    payload: textPayloadSchema,
  }),
})

/** the same two requests from an admin: any type but products, which have their own table */
export const createAdminDraftSchema = z.object({
  body: createBlogDraftSchema.shape.body.extend({
    type: contentTypeEnum.exclude(['PRODUCT']),
    payload: adminPayloadSchema,
  }),
})
export const updateAdminVersionSchema = z.object({
  params: updateBlogVersionSchema.shape.params,
  body: updateBlogVersionSchema.shape.body.extend({ payload: adminPayloadSchema }),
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

// ---------- ADMIN and PRODUCT_MANAGER (/api/manage/products) ----------

/** the website has a translated name for each of these: `categories` in its messages */
export const productCategoryEnum = z.enum([
  'insecticide',
  'other-insecticide',
  'fungicide',
  'herbicide',
  'fertiliser',
  'biological',
  'pgr',
])

const productBody = z
  .object({
    name: z.string().trim().min(2).max(80),
    /** the first is the one shown on the product's own page */
    categories: z
      .array(productCategoryEnum)
      .min(1, 'Choose at least one category')
      .refine((list) => new Set(list).size === list.length, 'A category is listed twice'),
    imageUrl: z.union([z.literal(''), z.url({ protocol: /^https$/ }).max(500)], 'Use a full address starting with https://'),
    note: z.string().trim().max(300),
    composition: z.string().trim().max(500),
    packs: z.array(z.string().trim().min(1).max(40)).max(30),
    benefits: z.array(z.string().trim().min(1).max(400)).max(30),
    isPublished: z.boolean(),
  })
  .strict()

export const listProductsSchema = z.object({
  query: pagination.extend({
    search: z.string().trim().max(80).optional(),
    category: productCategoryEnum.optional(),
    isPublished: z
      .enum(['true', 'false'])
      .transform((v) => v === 'true')
      .optional(),
  }),
})
export const createProductSchema = z.object({ body: productBody })
export const updateProductSchema = z.object({
  params: z.object({ id: uuid }),
  body: productBody.partial(),
})
