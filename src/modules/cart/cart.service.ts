import prisma from '../../lib/prisma'
import { AppError } from '../../middlewares/errorHandler'

async function getOrCreateCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    create: { userId },
    update: {},
    include: { items: { include: { product: true } } },
  })
}

export async function getCart(userId: string) {
  return getOrCreateCart(userId)
}

export async function addItem(userId: string, productId: string, quantity: number) {
  const product = await prisma.product.findUnique({ where: { id: productId } })
  if (!product) throw new AppError(404, 'Product not found')
  if (product.quantity < quantity) throw new AppError(409, 'Insufficient stock')

  const cart = await getOrCreateCart(userId)

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  })

  if (existing) {
    return prisma.cartItem.update({
      where: { cartId_productId: { cartId: cart.id, productId } },
      data: { quantity: existing.quantity + quantity },
    })
  }

  return prisma.cartItem.create({
    data: { cartId: cart.id, productId, quantity },
  })
}

export async function updateItem(userId: string, productId: string, quantity: number) {
  const cart = await prisma.cart.findUnique({ where: { userId } })
  if (!cart) throw new AppError(404, 'Cart not found')

  const item = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  })
  if (!item) throw new AppError(404, 'Item not found in cart')

  return prisma.cartItem.update({
    where: { cartId_productId: { cartId: cart.id, productId } },
    data: { quantity },
  })
}

export async function removeItem(userId: string, productId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } })
  if (!cart) throw new AppError(404, 'Cart not found')

  const item = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  })
  if (!item) throw new AppError(404, 'Item not found in cart')

  await prisma.cartItem.delete({
    where: { cartId_productId: { cartId: cart.id, productId } },
  })
}

export async function checkout(userId: string) {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    })

    if (!cart || cart.items.length === 0) {
      throw new AppError(400, 'Cart is empty')
    }

    for (const item of cart.items) {
      if (item.product.quantity < item.quantity) {
        throw new AppError(409, `Insufficient stock for product: ${item.product.name}`)
      }
    }

    const total = cart.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

    const order = await tx.order.create({
      data: {
        userId,
        total,
        items: {
          create: cart.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.product.price,
          })),
        },
      },
      include: { items: true },
    })

    for (const item of cart.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { quantity: { decrement: item.quantity } },
      })
    }

    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })

    return order
  })
}
