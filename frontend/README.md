# Velvet Vinyl: storefront (React, JavaScript)

The customer storefront **and admin console** for the coffee shop API. React 19 + Vite + Tailwind CSS 4,
plain JavaScript (no TypeScript). The menu, sign in, orders, checkout and admin tools all run against the
ASP.NET API in the folder next to this one.

## Run it

You need **Node.js 20 or newer**, and the API running.

```bash
# 1. Start the API (in the VelvetVinylApi project folder)
dotnet run --launch-profile https          # https://localhost:7114

# 2. Start the storefront (in this folder)
npm install
npm run dev                                 # http://localhost:3000
```

The dev server forwards `/api` and `/images` to the API, so there is no CORS setup. If your API runs somewhere
else, copy `.env.example` to `.env` and change `BACKEND_URL`.

If the browser or Node complains about the HTTPS certificate, trust the .NET dev certificate once:
`dotnet dev-certs https --trust`.

## Scripts

| Command           | What it does                                                              |
| ----------------- | ------------------------------------------------------------------------- |
| `npm run dev`     | Dev server with hot reload on port 3000                                   |
| `npm test`        | Unit tests (cart maths, product and order mapping)                        |
| `npm run build`   | Production build into `../VelvetVinylApi/wwwroot` (the API serves it)      |
| `npm run preview` | Serve the production build locally (also proxies `/api` and `/images`)    |

## Build and deploy

`npm run build` writes `index.html`, hashed files in `assets/`, and the bundled photos into
`VelvetVinylApi/wwwroot`. Uploaded product photos in `wwwroot/images` are preserved.

The API serves that folder at its own address, so production is a single deployment:

```bash
dotnet publish VelvetVinylApi/VelvetVinylApi.csproj -c Release
```

Publishing also runs `npm ci` (when `node_modules` is missing) and `npm run build` automatically.
Skip that step with `-p:SkipFrontendBuild=true` if the build was already produced.

## Admin console

Sign in with an account whose role is `Admin`, then choose **Console** in the header (or
**Admin console** in the footer). The console covers:

* Today's orders, revenue, open queue and most-ordered items
* Live order queue with status changes (refreshes every 20 seconds)
* Menu item create/edit/delete, including photo upload
* Category create/rename/delete

The console is code-split, so customers do not download it unless they are administrators.

## How it connects to the backend

| Screen                    | API call                                            |
| ------------------------- | --------------------------------------------------- |
| Menu, categories, options | `GET /api/storefront/menu`                          |
| Sign in / create account  | `POST /api/auth/login`, `POST /api/register`        |
| Place order               | `POST /api/storefront/orders`                       |
| Orders (history, status)  | `GET /api/storefront/orders/my` (refreshes every 15 s while open) |
| Cancel an order           | `POST /api/orders/{id}/cancel`                      |
| Admin: all orders         | `GET /api/orders`, `PATCH /api/orders/{id}/status`  |
| Admin: menu items         | `GET/POST/PUT/DELETE /api/products` (form-data for photos) |
| Admin: categories         | `GET/POST/PUT/DELETE /api/categories`               |
| Admin: starter menu       | `POST /api/storefront/seed-menu`                    |

* The browser only sends **what the customer picked** (item, size, milk, extras, note, pickup or delivery, tip %).
  The server works out every price, the tax, the delivery fee and the total. The page shows the same numbers
  beforehand because both use whole-cent maths and round half up.
* Photos and illustrations in `src/assets` are matched to menu items by name. A photo uploaded for an item in the
  admin panel takes priority. Items added in the admin panel appear automatically (without extra options).
* The bag is kept in the browser (`localStorage`); the sign-in token is kept the same way and is dropped when it expires.

## Project layout

```
src/
  api/          client.js (fetch + token), menu.js, orders.js, auth.js, admin.js,
                mapProduct.js, mapOrder.js
  components/   Header, Hero, menu/*, ItemModal, CartDrawer, OrdersModal, AuthModal
  components/admin/ AdminPanel (lazy-loaded), orders, menu, categories, item editor
  data/menu.js  the original menu: used for the bundled photos/illustrations and in tests
  hooks/        useAuth.js
  utils/cart.js bag, pricing and validation helpers
```
