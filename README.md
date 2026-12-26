# BookFish (Folio)

This is my full-stack bookstore project. The shop is called Folio in the
pages, with the BookFish logo in the header and footer. It looks like a
small literary magazine: a cover story, the shelf of books, a book of the
month, a chart and a Sunday newsletter.

## Features

- Browse books, search by title or author, filter by category and sort
  by newest, price or rating
- Book detail page with related books from the same category
- Register, log in and log out (with a remember me option)
- Shopping bag for guests; after login the guest bag is merged into the
  saved cart in MongoDB
- Checkout with pay on delivery (design preview, no real payment)
- Order history for each user
- Admin pages to see all orders, change order status and change user roles
- Newsletter signup
- Dark mode

## Tech stack

- Frontend: React, React Router, Tailwind CSS, Vite
- State: React Context (`ShopContext`) for the user, bag, dark mode and
  toast messages. Pages load their own data with `useState`/`useEffect`.
- Backend: Node, Express, Mongoose
- Database: MongoDB
- Auth: JWT saved in an httpOnly cookie, passwords hashed with bcrypt

## Setup

You need Node.js and a MongoDB database (local or MongoDB Atlas).

1. **Required:** copy `server/.env.example` to `server/.env` and fill in
   your own values:

   ```sh
   cp server/.env.example server/.env
   ```

   - `MONGO_URI` — your MongoDB connection string (required)
   - `JWT_SECRET` — a long random string of your own (required)
   - `CLIENT_URL` — leave as `http://localhost:5173` for local use
   - `PORT` — leave as `5000`
   - `ADMIN_EMAIL` — leave empty for now (see admin section below)

   Never commit your real `.env` file.

2. Install the packages for the server and the client:

   ```sh
   npm install --prefix server
   npm install --prefix client
   ```

3. Put the 24 sample books into the database:

   ```sh
   npm run seed
   ```

   Book covers come from Open Library using the ISBN. If a cover is not
   available, the site shows a local placeholder image instead.

4. Run the server and the client. They are two separate apps, so use two
   terminals:

   ```sh
   # terminal 1
   npm run dev:server

   # terminal 2
   npm run dev:client
   ```

   The website is at http://localhost:5173 and the API is at
   http://localhost:5000.

## Making the first admin

1. Register a normal account on the website.
2. In `server/.env`, set `ADMIN_EMAIL` to that account's email.
3. Restart the server. That account is now an admin.
4. Clear `ADMIN_EMAIL` in `.env` again, so it does not run every time.

Admins can open `/admin/orders` and `/admin/users`. From the users page
an admin can promote or demote other users.

## How it works

- **Auth:** when you register or log in, the server checks the password
  with bcrypt, makes a JWT and saves it in an httpOnly cookie called
  `folio_token`. The frontend sends the cookie with every request using
  `credentials: "include"`. On page load the frontend calls
  `GET /api/auth/me` to check who is logged in, so refreshing the page
  does not log you out. Remember me makes the token and cookie last
  30 days instead of a normal session.
- **Bag/cart:** guests keep their bag in React state only. When a guest
  logs in or registers, the frontend sends those items to the server one
  by one, and the server saves the cart on the user document in MongoDB.
  After that, every bag change goes through the API.
- **Orders:** checkout sends `POST /api/orders`. The server checks the
  stock for every book first, then reduces the stock, saves the order
  with the price at the time of buying, and clears the cart.
- **Books:** the home page sends the category, search text and sort
  choice to `GET /api/books`, and the server returns the matching books.

## Project structure

```text
bookfish/
  client/
    src/
      api.js            one fetch helper for all API calls
      context/          ShopContext: user, bag, dark mode, toast
      components/       header, footer, bag drawer, book card, ...
      pages/            home, book detail, login, checkout, admin, ...
  server/
    src/
      index.js          express app, routes, database connection
      models/           User, Book, Order, NewsletterSubscriber
      middleware/       protect and adminOnly
      routes/           auth, books, cart, orders, admin, newsletter
      data/books.js     the 24 sample books
      seed.js           puts the sample books into MongoDB
```

## Notes

- Checkout is pay on delivery / design preview. Orders are recorded and
  stock goes down, but no payment is collected and there is no payment
  gateway.
- Forgot password is also a design preview. It shows a message, but no
  reset email is sent.
- The newsletter only saves the email address. It does not send emails.

## Future improvements

- Real payment and a real password reset email
- Book reviews from users
- An admin page to add and edit books, not just orders and users
- Pagination when there are many more books
