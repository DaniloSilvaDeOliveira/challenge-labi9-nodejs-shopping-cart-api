import bcrypt from 'bcrypt'
import prisma from '../../lib/prisma'
import { generateToken } from '../../lib/token'

const SALT_ROUNDS = 10

export async function register(name: string, email: string, password: string) {
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return

  const hashed = await bcrypt.hash(password, SALT_ROUNDS)
  await prisma.user.create({ data: { name, email, password: hashed } })
}

export async function login(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) return null

  const match = await bcrypt.compare(password, user.password)
  if (!match) return null

  const token = generateToken()
  await prisma.session.create({ data: { id: token, userId: user.id } })
  return token
}

export async function logout(token: string) {
  await prisma.session.delete({ where: { id: token } })
}
