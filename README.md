# Retail Rush

An online clothes shop for India, with its own backend. It is a portfolio project: no money is taken and nothing is delivered.

## What it does

**Shoppers** can search the way they talk (“women ethnic dress under 2000”, with typos forgiven and suggestions while typing), filter by type, colour, price and discount, sort products, choose a size, keep a cart and a wishlist (saved to their account after login), save addresses, use a promo code (`WELCOME10`), check out with an Indian address, follow or cancel their orders, and review products they have received.

**The admin** can add, edit and hide products, change stock, and move orders from placed to shipped to delivered.

**Visitors** can press "Demo as shopper" or "Demo as admin" on the login page. A demo shopper account deletes itself after 24 hours. The demo admin is read-only and sees made-up orders only.

## Built with

React, React Router, Context API and SCSS on the front. Node.js, Express, MongoDB (Mongoose) and JWT on the back. Hosted on Vercel, with the API as one serverless function.

## How orders stay correct

- Prices, discounts and totals are worked out on the server, in whole paise. The browser only sends product numbers, sizes and quantities.
- Stock is taken in one step per product, so the last item can't be sold twice. If an order fails, its stock is given back.
- Each checkout has its own id, so a double click makes one order.

## Run it on your computer

You need Node.js 20 or newer and a MongoDB database.

```bash
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run seed           # adds the products and the demo admin
npm start              # shop on http://localhost:3000, API on port 5002
```

`npm test` runs the API tests on a temporary in-memory database.

To get your own admin account, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before `npm run seed`.

The photos of the ethnic wear, the dresses and the home page banners come from [Unsplash](https://unsplash.com/license) and load from there.
