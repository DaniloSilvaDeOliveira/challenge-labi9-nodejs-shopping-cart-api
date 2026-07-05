import prisma from '../../lib/prisma'
import { AppError } from '../../middlewares/errorHandler'

export function listProducts() {
  return prisma.product.findMany({ orderBy: { createdAt: 'desc' } })
}

export async function getProduct(id: string) {
  const product = await prisma.product.findUnique({ where: { id } })
  if (!product) throw new AppError(404, 'Product not found')
  return product
}

export function createProduct(data: {
  name: string
  price: number
  quantity: number
  description?: string
}) {
  return prisma.product.create({ data })
}

export async function updateProduct(
  id: string,
  data: { name?: string; price?: number; quantity?: number; description?: string },
) {
  await getProduct(id)
  return prisma.product.update({ where: { id }, data })
}

export async function deleteProduct(id: string) {
  await getProduct(id)
  await prisma.product.delete({ where: { id } })
}
