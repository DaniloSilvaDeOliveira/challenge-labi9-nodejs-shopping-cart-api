import { Request, Response } from 'express'
import { registerSchema, loginSchema } from './auth.schema'
import * as authService from './auth.service'

export async function register(req: Request, res: Response) {
  const { name, email, password } = registerSchema.parse(req.body)
  await authService.register(name, email, password)
  res.status(201).json({ message: 'If this email is not already in use, your account has been created' })
}

export async function login(req: Request, res: Response) {
  const { email, password } = loginSchema.parse(req.body)
  const token = await authService.login(email, password)

  if (!token) {
    res.status(401).json({ message: 'Invalid credentials' })
    return
  }

  res.status(200).json({ token })
}

export async function logout(req: Request, res: Response) {
  const token = req.headers.authorization!.slice(7)
  await authService.logout(token)
  res.status(200).json({ message: 'Logged out' })
}
