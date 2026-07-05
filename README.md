# Shopping Cart API

A RESTful shopping cart API built with Node.js and TypeScript. Features role-based access control, opaque session tokens, atomic checkout with race condition protection, and security best practices out of the box.

---

## Tech Stack

* **Runtime:** Node.js + TypeScript
* **Framework:** Express 5
* **ORM:** Prisma 5 with SQLite
* **Validation:** Zod
* **Security:** Helmet, express-rate-limit, bcrypt
* **Docs:** Swagger UI at `/docs` and raw OpenAPI JSON at `/docs/json`

---

## Features

* **Two roles:** Admin manages products; Customer manages cart and purchases
* **Opaque session tokens** stored in the database with real logout support
* **Inactivity timeout** per role: 1 hour for Customer, 5 minutes for Admin
* **Atomic checkout** wrapped in a database transaction to prevent race conditions and overselling
* **Generic auth error messages** to prevent user enumeration
* **Rate limiting** on the login endpoint
* **XSS protection** via Helmet security headers

---

## Getting Started

**Requirements:** Node.js 18 or later

```bash
git clone https://github.com/DaniloSilvaDeOliveira/challenge-labi9-nodejs-shopping-cart-api
cd challenge-labi9-nodejs-shopping-cart-api
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

The server starts on `http://localhost:3000`.
Swagger UI is available at `http://localhost:3000/docs`.

To import the collection into Bruno, Insomnia or Postman, use the raw spec at `http://localhost:3000/docs/json` (OpenAPI 3.0 import, server must be running).

### Default admin account

```
email:    admin@labi9.com
password: admin123
```

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite database path |
| `PORT` | `3000` | HTTP port |
| `DISABLE_RATE_LIMIT` | `false` | Set to `true` to disable login rate limiting (useful for testing) |

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server with hot reload |
| `npm start` | Build and start production server |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run db:migrate` | Run database migrations |
| `npm run db:seed` | Seed default admin account |

---

## API Overview

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Register a new customer account |
| POST | `/auth/login` | No | Login and receive a session token |
| POST | `/auth/logout` | Yes | Invalidate the current session |

### Products

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/products` | Any | List all products |
| GET | `/products/:id` | Any | Get a product |
| POST | `/products` | Admin | Create a product |
| PUT | `/products/:id` | Admin | Update a product |
| DELETE | `/products/:id` | Admin | Delete a product |

### Cart

| Method | Endpoint | Role | Description |
|---|---|---|---|
| GET | `/cart` | Customer | View cart |
| POST | `/cart/items` | Customer | Add item to cart |
| PATCH | `/cart/items/:productId` | Customer | Update item quantity |
| DELETE | `/cart/items/:productId` | Customer | Remove item from cart |
| POST | `/cart/checkout` | Customer | Complete purchase |

---

## Project Structure

```
src/
  app.ts
  server.ts
  lib/
    prisma.ts
    token.ts
    swagger.ts
  middlewares/
    auth.ts
    role.ts
    errorHandler.ts
  modules/
    auth/
    products/
    cart/
prisma/
  schema.prisma
  seed.ts
```

Each module follows a `router > controller > service > schema` pattern to keep responsibilities separated and the code easy to navigate.

---

## Security Notes

* Passwords hashed with bcrypt (10 rounds)
* Session tokens generated with `crypto.randomBytes(32)` and stored server-side
* All error responses return only a generic `message` field, no stack traces or internal details exposed
* Login failures return the same response regardless of whether the email exists
* Registration always returns a generic 201 to prevent user enumeration
* Login endpoint limited to 10 attempts per 15 minutes per IP
