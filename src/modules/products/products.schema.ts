import { z } from 'zod'

export const createProductSchema = z.object({
  name: z.string().trim().min(1),
  price: z.number().positive(),
  quantity: z.number().int().min(0),
  description: z.string().trim().optional(),
})

export const updateProductSchema = createProductSchema.partial()
