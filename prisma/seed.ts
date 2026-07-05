import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

async function main() {
  const existing = await prisma.user.findUnique({ where: { email: 'admin@labi9.com' } })
  if (existing) return

  const password = await bcrypt.hash('admin123', 10)
  await prisma.user.create({
    data: {
      name: 'Admin',
      email: 'admin@labi9.com',
      password,
      role: 'ADMIN',
    },
  })

  console.log('Seed complete: admin@labi9.com / admin123')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
