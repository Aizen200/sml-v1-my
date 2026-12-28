/**
 * Adds the website's products to the database, from prisma/data/products.json:
 *
 *   npm run products:import
 *
 * Safe to re-run: it only adds products that are missing. One that is already
 * there is left alone, since it may have been edited in the portal.
 */
import { readFileSync } from 'node:fs'
import { z } from 'zod'

import { prisma } from '../src/db.js'
import { createProductSchema } from '../src/schemas/index.js'

const file = z.array(createProductSchema.shape.body.omit({ isPublished: true }).extend({ slug: z.string().regex(/^[a-z0-9-]{1,80}$/) }))

async function main() {
  const products = file.parse(JSON.parse(readFileSync(new URL('../prisma/data/products.json', import.meta.url), 'utf8')))
  const { count } = await prisma.product.createMany({
    // sortOrder is the place in the file
    data: products.map((product, sortOrder) => ({ ...product, sortOrder })),
    skipDuplicates: true,
  })
  console.log(`Products added: ${count}. Already there, left as they are: ${products.length - count}.`)
  console.log(`Products in the database now: ${await prisma.product.count()}`)
}

main()
  .catch((error: Error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
