# Folio.

A full-stack independent bookstore presented as a literary magazine. The client is React, Vite, Tailwind CSS and Redux Toolkit; the API is Express and MongoDB/Mongoose. Authentication uses an HTTP-only JWT cookie. No auth token is stored in browser storage.

## Requirements

- Node.js 20+
- MongoDB running locally or a MongoDB connection string

## Setup

1. Copy `.env.example` to `server/.env` and set `MONGO_URI`, `JWT_SECRET`, and `COOKIE_SECRET` to your own values. Keep the secrets private.
2. Install dependencies:

   ```sh
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

3. Load the 24 sample books:

   ```sh
   npm run seed
   ```

   Covers use Open Library ISBN images; if a cover is unavailable, the client displays its local `client/public/book-placeholder.svg`.
4. Start both applications from the project root:

   ```sh
   npm run dev
   ```

   The Vite client is at `http://localhost:5173`; the API is at `http://localhost:5000`. To use another client origin or API host, change `CLIENT_URL` in `server/.env` and set `VITE_API_URL` in `client/.env`.

## Trying the app

1. Create an account on **Make an account**. The server validates the fields, hashes the password, and returns a user while setting the HTTP-only auth cookie.
2. Log out and back in to try **Remember me**. Use **Forgot password?** to see the design-preview note; no reset email is sent.
3. Add a book to your bag. A guest bag is held in Redux memory; after login, its items are merged into the user’s MongoDB cart. Refresh after login to see the saved cart.
4. Continue to checkout and place a **Pay on delivery / design preview** order. This records the order and adjusts stock; it does not collect payment.
5. View previous orders under **Orders**.

To create the first admin, register an account, set `ADMIN_EMAIL` in `server/.env` to that account's email, and restart the API. Remove or clear `ADMIN_EMAIL` afterward. Existing admins can then promote or demote users from `/admin/users`.
The `/admin/orders`, `/admin/users`, and `/api/admin/*` pages and endpoints require the `admin` role.

## API outline

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/books`, `GET /api/books/:id`, `GET /api/books/search?q=...`
- `POST /api/newsletter`
- Authenticated `GET/POST /api/cart`, `PUT/DELETE /api/cart/:bookId`
- Authenticated `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
- Admin-only `GET /api/admin/orders`, `PUT /api/admin/orders/:id`
- Admin-only `GET /api/admin/users`, `PATCH /api/admin/users/:id/role`

The client sends API requests with credentials through Redux Toolkit async thunks. Set `VITE_API_URL` only when the API is not at `http://localhost:5000/api`.
