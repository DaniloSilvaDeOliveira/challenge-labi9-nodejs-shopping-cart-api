import { Router } from 'express'
import { authenticate } from '../../middlewares/auth'
import { requireRole } from '../../middlewares/role'
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from './products.controller'

const router = Router()

router.use(authenticate)

router.get('/', listProducts)
router.get('/:id', getProduct)
router.post('/', requireRole('ADMIN'), createProduct)
router.put('/:id', requireRole('ADMIN'), updateProduct)
router.delete('/:id', requireRole('ADMIN'), deleteProduct)

export default router
