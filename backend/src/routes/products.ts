import { Router } from 'express'

import { prisma } from '../db.js'
import { Prisma, type Product } from '../generated/prisma/client.js'
import { audit } from '../lib/audit.js'
import { HttpError } from '../lib/errors.js'
import { parseRequest } from '../lib/validate.js'
import { actorOf, requireRole, requireStaff } from '../middleware/requireStaff.js'
import { createProductSchema, idParamSchema, listProductsSchema, updateProductSchema } from '../schemas/index.js'

const ORDER: Prisma.ProductOrderByWithRelationInput[] = [{ sortOrder: 'asc' }, { name: 'asc' }]

// ---------- the website ----------

export const productsRouter = Router()

/** The whole catalogue, in the order the website shows it. */
productsRouter.get('/', async (_req, res) => {
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    orderBy: ORDER,
    select: {
      slug: true,
      name: true,
      categories: true,
      imageUrl: true,
      note: true,
      composition: true,
      packs: true,
      benefits: true,
    },
  })
  res.set('Cache-Control', 'public, max-age=60')
  res.json({ products })
})

// ---------- the portal ----------

/** Changes go straight to the website: there is no approval step, but each one is in the audit trail. */
export const manageProductsRouter = Router()
manageProductsRouter.use(requireStaff, requireRole('ADMIN', 'PRODUCT_MANAGER'))

/** Same rules as productSlug() in frontend/data/products.ts: "Emerald Z+" → "emerald-z-plus" */
const slugFor = (name: string) =>
  name
    .toLowerCase()
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

manageProductsRouter.get('/', async (req, res) => {
  const { page, limit, search, category, isPublished } = parseRequest(listProductsSchema, req).query
  const contains = search ? { contains: search, mode: 'insensitive' as const } : undefined
  const where: Prisma.ProductWhereInput = {
    categories: category && { has: category },
    isPublished,
    ...(contains && { OR: [{ name: contains }, { composition: contains }] }),
  }
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({ where, orderBy: ORDER, skip: (page - 1) * limit, take: limit }),
    prisma.product.count({ where }),
  ])
  res.json({ items, page, limit, total })
})

manageProductsRouter.get('/:id', async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) throw new HttpError(404, 'Product not found')
  res.json({ product })
})

manageProductsRouter.post('/', async (req, res) => {
  const { body } = parseRequest(createProductSchema, req)
  const slug = slugFor(body.name)
  if (!slug) {
    const message = 'The name needs at least one English letter or number, for its web address'
    throw new HttpError(400, message, { fieldErrors: { name: [message] } })
  }
  try {
    const product = await prisma.$transaction(async (tx) => {
      const last = await tx.product.aggregate({ _max: { sortOrder: true } })
      const created = await tx.product.create({ data: { ...body, slug, sortOrder: (last._max.sortOrder ?? -1) + 1 } })
      await audit(tx, actorOf(req), 'product.create', { table: 'products', id: created.id }, { new: { slug, ...body } })
      return created
    })
    res.status(201).json({ product })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const message = `There is already a product at /product/${slug}`
      throw new HttpError(409, message, { fieldErrors: { name: [message] } })
    }
    throw error
  }
})

manageProductsRouter.patch('/:id', async (req, res) => {
  const { params, body } = parseRequest(updateProductSchema, req)
  const product = await prisma.$transaction(async (tx) => {
    // holds the row, so that what is logged as the old value really was
    await tx.$queryRaw`SELECT 1 FROM products WHERE id = ${params.id}::uuid FOR UPDATE`
    const before = await tx.product.findUnique({ where: { id: params.id } })
    if (!before) throw new HttpError(404, 'Product not found')

    const changed = (Object.keys(body) as (keyof typeof body & keyof Product)[]).filter(
      (key) => body[key] !== undefined && JSON.stringify(body[key]) !== JSON.stringify(before[key]),
    )
    if (changed.length === 0) return before
    const pick = (from: Partial<Product>) =>
      Object.fromEntries(changed.map((key) => [key, from[key]])) as Prisma.InputJsonObject

    const after = await tx.product.update({ where: { id: params.id }, data: body })
    await audit(tx, actorOf(req), 'product.update', { table: 'products', id: params.id }, {
      old: { slug: before.slug, ...pick(before) },
      new: { slug: before.slug, ...pick(after) },
    })
    return after
  })
  res.json({ product })
})

/** For good, unlike hiding it. The audit trail keeps everything it said. */
manageProductsRouter.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  const { id } = parseRequest(idParamSchema, req).params
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM products WHERE id = ${id}::uuid FOR UPDATE`
    const product = await tx.product.findUnique({ where: { id }, omit: { id: true, createdAt: true, updatedAt: true } })
    if (!product) throw new HttpError(404, 'Product not found')
    await tx.product.delete({ where: { id } })
    // or a new product with the same address would take over the old prices
    const prices = await tx.productPrice.findMany({
      where: { productSlug: product.slug },
      select: { marketCode: true, packSize: true, amount: true },
    })
    await tx.productPrice.deleteMany({ where: { productSlug: product.slug } })
    await audit(tx, actorOf(req), 'product.delete', { table: 'products', id }, {
      old: { ...product, prices: prices.map((price) => ({ ...price, amount: price.amount.toString() })) },
    })
  })
  res.status(204).end()
})
