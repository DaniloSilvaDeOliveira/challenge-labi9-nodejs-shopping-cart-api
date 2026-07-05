import { Request, Response } from 'express'
import { createProductSchema, updateProductSchema } from './products.schema'
import * as productsService from './products.service'

export async function listProducts(_req: Request, res: Response) {
  const products = await productsService.listProducts()
  res.json(products)
}

export async function getProduct(req: Request, res: Response) {
  const product = await productsService.getProduct(req.params['id'] as string)
  res.json(product)
}

export async function createProduct(req: Request, res: Response) {
  const data = createProductSchema.parse(req.body)
  const product = await productsService.createProduct(data)
  res.status(201).json(product)
}

export async function updateProduct(req: Request, res: Response) {
  const data = updateProductSchema.parse(req.body)
  const product = await productsService.updateProduct(req.params['id'] as string, data)
  res.json(product)
}

export async function deleteProduct(req: Request, res: Response) {
  await productsService.deleteProduct(req.params['id'] as string)
  res.status(204).send()
}
