
# ☕ Velvet Vinyl Coffee API — ASP.NET Core (.NET 10)

A lightweight and fast REST API built with **ASP.NET Core (.NET 10)** for **Velvet Vinyl**, a coffee house in Thane, Maharashtra — including user authentication, menu management, image uploads, customer orders, and a React storefront + admin console served by the same app.

The storefront is priced in **INR (₹)**, adds **5% GST**, and offers counter pickup or bike-courier delivery across Thane.

![.NET](https://img.shields.io/badge/.NET-10.0-purple?style=flat\&logo=dotnet)
![Database](https://img.shields.io/badge/Database-SQL_Server-red?style=flat\&logo=microsoft-sql-server)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📍 Store

| | |
| --- | --- |
| Name | Velvet Vinyl Coffee House |
| Address | Shop 7, Rustomjee Urbania, Majiwada, Thane West, Maharashtra 400601 |
| Phone | +91 22 4890 2210 |
| Hours | Open daily · 7:30 AM – 10:00 PM |
| Currency | INR (₹), GST 5% |
| Delivery | Bike courier across Thane · complimentary over ₹999 (₹49 below) |

The visible store details live in `frontend/src/data/store.js`; the pricing rules live in
`frontend/src/utils/cart.js` and `VelvetVinylApi/Services/StorefrontPricing.cs`.

---

## ✨ Features

* **JWT Authentication**

  * User Login
  * Admin Login
* **Menu Management**

  * Add new items with photo upload (Admin)
  * Delete items (Admin)
  * Public GET for all items
* **Storefront (React)**

  * Menu with item options, bag, checkout, pickup or delivery, order history
  * Sign in / create account, reorder, cancel a pending order
* **Admin Console (React)**

  * Live order queue, status changes, daily revenue and top sellers
  * Add/edit/delete menu items with photo upload, manage categories
* **Orders**

  * Users can place orders with multiple items
* **Image Hosting**

  * Images served from backend (`wwwroot/images`)
* **Entity Framework Core**

  * Code-first migrations
* **Role-based Authorization**

---

## 🛠 Tech Stack

| Category       | Technology                            |
| -------------- | ------------------------------------- |
| Framework      | ASP.NET Core Web API (.NET 10)        |
| Frontend       | React 19 + Vite + Tailwind CSS 4      |
| Database       | Microsoft SQL Server                  |
| ORM            | Entity Framework Core                 |
| Authentication | JWT                                   |
| Image Upload   | Form-Data → Saved in `wwwroot/images` |

---

## 🚀 Getting Started

### 1. Prerequisites

* ✔ .NET 10 SDK
* ✔ SQL Server (LocalDB / Express / Full)
* ✔ Node.js 20+ (frontend)

---

### 2. Configure the Database

Open **appsettings.json**:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\ProjectModels;Database=SimpleCoffeeDb;Trusted_Connection=True;"
}
```

---

### 3. Apply Migrations

```bash
dotnet ef database update
```

---

### 4. Set Secrets (required)

The JWT signing key and first admin account are **not** stored in the code. Set them once with .NET user-secrets (run inside the `VelvetVinylApi` project folder):

```bash
dotnet user-secrets set "Jwt:Key" "<a long random string, 64+ characters>"
dotnet user-secrets set "Admin:Email" "you@example.com"
dotnet user-secrets set "Admin:Password" "a-strong-password"
```

In production, use the environment variables `Jwt__Key`, `Admin__Email` and `Admin__Password` instead.

---

### 5. Run the Project

**Development** uses the Vite dev server (hot reload) and proxies `/api` and `/images` to the API:

```bash
# terminal 1 — API
dotnet run --project VelvetVinylApi --launch-profile https   # https://localhost:7114

# terminal 2 — storefront + admin console
cd frontend
npm install
npm run dev                                                 # http://localhost:3000
```

**Production** is a single deployment. The build goes into `wwwroot`, and the API serves it:

```bash
cd frontend && npm run build && cd ..
dotnet publish VelvetVinylApi/VelvetVinylApi.csproj -c Release
```

`dotnet publish` runs the frontend build automatically (skip with `-p:SkipFrontendBuild=true`).
Open the published app's URL: the React storefront is at `/`, the admin console opens from the
**Console** link after signing in with an admin account.

---

## 🔑 Admin Setup

All new registered users are created as **User**. The admin account is created automatically on startup from the `Admin:Email` / `Admin:Password` secrets above (if a user with that email already exists, it is promoted to Admin). No SQL needed.

---

## 📡 API Endpoints

### 👤 Authentication

| Method | Endpoint           | Description                         |
| ------ | ------------------ | ----------------------------------- |
| POST   | `/api/register`    | Create new user (password min 8)   |
| POST   | `/api/auth/login`  | Login (returns JWT + role)          |
| POST   | `/api/login/user`  | Login alias                          |
| POST   | `/api/login/admin` | Login, admins only                  |

---

### ☕ Products (Menu)

| Method | Endpoint                | Description                               | Auth   |
| ------ | ----------------------- | ----------------------------------------- | ------ |
| GET    | `/api/products`         | All items (`?categoryId=` and `?search=`) | Public |
| GET    | `/api/products/{id}`    | One item                                  | Public |
| POST   | `/api/products`         | Add item (form-data + image)              | Admin  |
| PUT    | `/api/products/{id}`    | Update item (image optional)              | Admin  |
| DELETE | `/api/products/{id}`    | Delete item (blocked if it has orders)    | Admin  |
| GET    | `/api/categories`       | All categories with product counts        | Public |
| POST   | `/api/categories`       | Add category                              | Admin  |
| PUT    | `/api/categories/{id}`  | Rename category                           | Admin  |
| DELETE | `/api/categories/{id}`  | Delete empty category                     | Admin  |

---

### 🛒 Orders

| Method | Endpoint                    | Description                                          | Auth  |
| ------ | --------------------------- | ---------------------------------------------------- | ----- |
| POST   | `/api/order`                | Place order: `{ "items": [{ "productId", "quantity" }] }` | User  |
| GET    | `/api/orders/my`            | My order history                                     | User  |
| GET    | `/api/orders/{id}`          | One order (owner or admin)                           | User  |
| POST   | `/api/orders/{id}/cancel`   | Cancel my order (only while Pending)                 | User  |
| GET    | `/api/orders`               | All orders (`?status=`)                              | Admin |
| PATCH  | `/api/orders/{id}/status`   | Set status: Pending, Preparing, Ready, Completed, Cancelled | Admin |

Prices and totals are always calculated on the server from the database.

---

### 🥐 Storefront

| Method | Endpoint                      | Description                                      | Auth   |
| ------ | ----------------------------- | ------------------------------------------------ | ------ |
| GET    | `/api/storefront/menu`        | Menu with sizes, milks, extras and display order | Public |
| POST   | `/api/storefront/orders`      | Place a storefront order (server prices it)      | User   |
| GET    | `/api/storefront/orders/my`   | My storefront orders, newest first               | User   |
| POST   | `/api/storefront/seed-menu`   | Add any missing starter menu items               | Admin  |

---

## 📂 Project Structure

```
VelvetVinylApi/
  Controllers/       -> API controllers (Auth, Product, Category, Order, Storefront)
  Dtos/              -> Request/response shapes
  Services/          -> Password hashing, JWT, pricing, menu seeder
  Models/            -> Entity models (User, Product, Category, Order)
  Data/              -> DbContext class
  wwwroot/images/    -> Uploaded product images
  wwwroot/           -> Built React app (index.html + assets, generated by npm run build)
  Program.cs         -> Middleware, JWT, SPA hosting

frontend/            -> React 19 + Vite source (storefront and admin console)
  src/api/           -> API client, auth, menu, orders, admin calls
  src/components/    -> Storefront components + components/admin
  src/utils/         -> Cart, pricing and validation helpers
```

---

