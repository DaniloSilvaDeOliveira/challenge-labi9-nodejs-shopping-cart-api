import { Request, Response } from 'express'
import { addItemSchema, updateItemSchema } from './cart.schema'
import * as cartService from './cart.service'

export async function getCart(req: Request, res: Response) {
  const cart = await cartService.getCart(req.user!.id)
  res.json(cart)
}

export async function addItem(req: Request, res: Response) {
  const { productId, quantity } = addItemSchema.parse(req.body)
  const item = await cartService.addItem(req.user!.id, productId, quantity)
  res.status(201).json(item)
}

export async function updateItem(req: Request, res: Response) {
  const { quantity } = updateItemSchema.parse(req.body)
  const item = await cartService.updateItem(req.user!.id, req.params['productId'] as string, quantity)
  res.json(item)
}

export async function removeItem(req: Request, res: Response) {
  await cartService.removeItem(req.user!.id, req.params['productId'] as string)
  res.status(204).send()
}

export async function checkout(req: Request, res: Response) {
  const order = await cartService.checkout(req.user!.id)
  res.status(201).json(order)
}
