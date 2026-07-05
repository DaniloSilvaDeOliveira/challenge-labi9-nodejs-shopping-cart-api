import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { register, login, logout } from './auth.controller'
import { authenticate } from '../../middlewares/auth'

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skip: () => process.env.DISABLE_RATE_LIMIT === 'true',
  message: { message: 'Too many login attempts, please try again later' },
})

const router = Router()

router.post('/register', register)
router.post('/login', loginLimiter, login)
router.post('/logout', authenticate, logout)

export default router
