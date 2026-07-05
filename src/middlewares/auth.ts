import { Request, Response, NextFunction } from 'express'
import prisma from '../lib/prisma'

const INACTIVITY_LIMITS: Record<string, number> = {
  ADMIN: 5 * 60 * 1000,
  CUSTOMER: 60 * 60 * 1000,
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Missing token' })
    return
  }

  const token = header.slice(7)

  const session = await prisma.session.findUnique({
    where: { id: token },
    include: { user: true },
  })

  if (!session) {
    res.status(401).json({ message: 'Invalid token' })
    return
  }

  const elapsed = Date.now() - session.lastActivityAt.getTime()
  const limit = INACTIVITY_LIMITS[session.user.role]

  if (elapsed > limit) {
    await prisma.session.delete({ where: { id: token } })
    res.status(401).json({ message: 'Session expired' })
    return
  }

  await prisma.session.update({
    where: { id: token },
    data: { lastActivityAt: new Date() },
  })

  req.user = session.user
  next()
}
