import { Router } from 'express'
import { authenticate } from '../../middlewares/auth'
import { requireRole } from '../../middlewares/role'
import { getCart, addItem, updateItem, removeItem, checkout } from './cart.controller'

const router = Router()

router.use(authenticate)
router.use(requireRole('CUSTOMER'))

router.get('/', getCart)
router.post('/items', addItem)
router.patch('/items/:productId', updateItem)
router.delete('/items/:productId', removeItem)
router.post('/checkout', checkout)

export default router
