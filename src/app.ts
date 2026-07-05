import 'dotenv/config'
import express from 'express'
import helmet from 'helmet'
import swaggerUi from 'swagger-ui-express'
import authRouter from './modules/auth/auth.router'
import productsRouter from './modules/products/products.router'
import cartRouter from './modules/cart/cart.router'
import { errorHandler } from './middlewares/errorHandler'
import swaggerSpec from './lib/swagger'

const app = express()

app.use(helmet({ contentSecurityPolicy: false }))
app.use(express.json())

app.get('/docs/json', (_req, res) => res.json(swaggerSpec))
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

app.use('/auth', authRouter)
app.use('/products', productsRouter)
app.use('/cart', cartRouter)

app.use(errorHandler)

export default app
