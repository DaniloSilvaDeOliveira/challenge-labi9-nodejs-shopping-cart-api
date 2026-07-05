import { Request, Response, NextFunction } from 'express'

export function requireRole(role: 'ADMIN' | 'CUSTOMER') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      res.status(403).json({ message: 'Forbidden' })
      return
    }
    next()
  }
}
