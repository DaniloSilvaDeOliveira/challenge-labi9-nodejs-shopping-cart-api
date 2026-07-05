import { OpenAPIV3 } from 'openapi-types'

const bearerAuth: OpenAPIV3.SecuritySchemeObject = {
  type: 'http',
  scheme: 'bearer',
}

const userSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string' },
    role: { type: 'string', enum: ['ADMIN', 'CUSTOMER'] },
    createdAt: { type: 'string', format: 'date-time' },
  },
}

const productSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    name: { type: 'string' },
    price: { type: 'number' },
    quantity: { type: 'integer' },
    description: { type: 'string', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
}

const cartItemSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    cartId: { type: 'string' },
    productId: { type: 'string' },
    quantity: { type: 'integer' },
    product: { '$ref': '#/components/schemas/Product' },
  },
}

const cartSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    userId: { type: 'string' },
    items: { type: 'array', items: { '$ref': '#/components/schemas/CartItem' } },
  },
}

const orderItemSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    productId: { type: 'string' },
    quantity: { type: 'integer' },
    price: { type: 'number' },
  },
}

const orderSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    userId: { type: 'string' },
    total: { type: 'number' },
    items: { type: 'array', items: { '$ref': '#/components/schemas/OrderItem' } },
    createdAt: { type: 'string', format: 'date-time' },
  },
}

const errorSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    message: { type: 'string' },
  },
}

const spec: OpenAPIV3.Document = {
  openapi: '3.0.0',
  info: {
    title: 'Labi9 NodeJS Challenge',
    version: '1.0.0',
    description: 'Shopping cart API with role-based access control',
  },
  components: {
    securitySchemes: { bearerAuth },
    schemas: {
      User: userSchema,
      Product: productSchema,
      CartItem: cartItemSchema,
      Cart: cartSchema,
      OrderItem: orderItemSchema,
      Order: orderSchema,
      Error: errorSchema,
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new customer account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Account creation initiated', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '400': { description: 'Validation error', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and receive a session token',
        description: 'Limited to 10 attempts per 15 minutes per IP. Disable with `DISABLE_RATE_LIMIT=true` in `.env`.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: { token: { type: 'string' } },
                },
              },
            },
          },
          '401': { description: 'Invalid credentials', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '429': { description: 'Too many login attempts', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout and invalidate the current session',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Logged out', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/products': {
      get: {
        tags: ['Products'],
        summary: 'List all products',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Product list',
            content: { 'application/json': { schema: { type: 'array', items: { '$ref': '#/components/schemas/Product' } } } },
          },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
      post: {
        tags: ['Products'],
        summary: 'Create a product (ADMIN only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'price', 'quantity'],
                properties: {
                  name: { type: 'string' },
                  price: { type: 'number' },
                  quantity: { type: 'integer' },
                  description: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Product created', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Product' } } } },
          '400': { description: 'Validation error', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/products/{id}': {
      get: {
        tags: ['Products'],
        summary: 'Get a product by id',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '200': { description: 'Product', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Product' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '404': { description: 'Not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
      put: {
        tags: ['Products'],
        summary: 'Update a product (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  price: { type: 'number' },
                  quantity: { type: 'integer' },
                  description: { type: 'string' },
                },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Product updated', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Product' } } } },
          '400': { description: 'Validation error', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '404': { description: 'Not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
      delete: {
        tags: ['Products'],
        summary: 'Delete a product (ADMIN only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '204': { description: 'Product deleted' },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '404': { description: 'Not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/cart': {
      get: {
        tags: ['Cart'],
        summary: 'Get the current user cart (CUSTOMER only)',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': { description: 'Cart', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Cart' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/cart/items': {
      post: {
        tags: ['Cart'],
        summary: 'Add a product to cart (CUSTOMER only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['productId', 'quantity'],
                properties: {
                  productId: { type: 'string' },
                  quantity: { type: 'integer', minimum: 1 },
                },
              },
            },
          },
        },
        responses: {
          '201': { description: 'Item added', content: { 'application/json': { schema: { '$ref': '#/components/schemas/CartItem' } } } },
          '400': { description: 'Validation error', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '404': { description: 'Product not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '409': { description: 'Insufficient stock', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/cart/items/{productId}': {
      patch: {
        tags: ['Cart'],
        summary: 'Update item quantity in cart (CUSTOMER only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['quantity'],
                properties: { quantity: { type: 'integer', minimum: 1 } },
              },
            },
          },
        },
        responses: {
          '200': { description: 'Item updated', content: { 'application/json': { schema: { '$ref': '#/components/schemas/CartItem' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '404': { description: 'Item not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
      delete: {
        tags: ['Cart'],
        summary: 'Remove an item from cart (CUSTOMER only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'productId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: {
          '204': { description: 'Item removed' },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '404': { description: 'Item not found', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
    '/cart/checkout': {
      post: {
        tags: ['Cart'],
        summary: 'Complete the purchase (CUSTOMER only)',
        description: 'Atomically creates an order, decrements stock and clears the cart.',
        security: [{ bearerAuth: [] }],
        responses: {
          '201': { description: 'Order created', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Order' } } } },
          '400': { description: 'Cart is empty', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '401': { description: 'Unauthorized', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '403': { description: 'Forbidden', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
          '409': { description: 'Insufficient stock for one or more products', content: { 'application/json': { schema: { '$ref': '#/components/schemas/Error' } } } },
        },
      },
    },
  },
}

export default spec
