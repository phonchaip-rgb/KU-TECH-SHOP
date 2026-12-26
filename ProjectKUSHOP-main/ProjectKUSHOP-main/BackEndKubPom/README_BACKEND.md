# Technology E-Commerce Backend

Node.js + Express + PostgreSQL backend based on the supplied KUSHOP project and the current `tech_ecommerce` schema.

## Before running

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and enter your local PostgreSQL credentials. Never share `.env`.
3. Set `DB=tech_ecommerce` (or the actual database name you are using).
4. Ensure the database schema includes `products`, `brands`, `pdTypes`, `members`, `duties`, `carts`, `cartDtl`, `orders`, and `orderItems` with the column names from `tech_ecommerce_export.sql` and the order migration.
5. Run `npm install`.
6. Run `npm run dev` or `npm start`.
7. Open `http://localhost:3000/health` and `http://localhost:3000/api-docs`.

## Roles

The existing schema uses `duties.dutyId = 1` for Admin and `duties.dutyId = 2` for Member. The server reads `ADMIN_DUTY_ID` from `.env` (defaults to `1`). Public registration always creates a Member; only an authenticated Admin can promote a member.

## Main endpoints

- `GET /products`, `GET /products/:id`, `GET /products/search/:id`, `GET /products/brand/:id`, `GET /brands`, `GET /product-types`
- `POST /members`, `POST /members/login`, `GET /members/detail`, `GET /members/logout`
- `PUT /members/me`, `PATCH /members/me/password`, `POST /members/uploadimg`
- Admin: `GET /members`, `PATCH /members/:email/status`, `PATCH /members/:email/role`, `POST/PUT/DELETE /products...`
- Cart: `POST /carts/chkcart`, `POST /carts/addcart`, `POST /carts/addcartdtl`, `GET /carts/getcart/:id`, `GET /carts/getcartdtl/:id`, `PATCH /carts/items/:pdId`, `DELETE /carts/:cartId/items/:pdId`, `DELETE /carts`
- Checkout/history: `POST /orders/checkout`, `GET /orders`, `GET /orders/:id`, Admin `GET /admin/orders` or `GET /members/:email/orders`

Authentication uses an HttpOnly `token` cookie; the login response also returns the member profile. Browser requests that use cookies must set `credentials: 'include'` / `withCredentials: true`.

## Notes

- Product mutations require Admin role. Member-facing order/cart queries use the authenticated account, not an email supplied by the browser.
- Checkout validates current stock and price in PostgreSQL, snapshots product fields into `orderItems`, decrements stock, confirms the cart and creates the order in one database transaction.
- Product delete removes the row; if the product is still referenced (cart/order history) it falls back to a soft-delete (`pdActive=false`) so old orders remain meaningful.
- Uploads are limited to image types and 5 MB. Product upload uses `POST /products/:id/image` with multipart field `file`.
- If the current SQL schema differs from the schema dump, reconcile the column names before starting. The backend intentionally targets the exported schema's `pdStock`, `pdActive`, `cartCfDate`, and `cartTotal` fields.
