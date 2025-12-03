
# ☕ Coffee Shop API — ASP.NET Core (.NET 10)

A lightweight and fast REST API built with **ASP.NET Core (.NET 10)** for managing Coffee Shop operations — including user authentication, menu management, image uploads, and customer orders.

![.NET](https://img.shields.io/badge/.NET-10.0-purple?style=flat\&logo=dotnet)
![Database](https://img.shields.io/badge/Database-SQL_Server-red?style=flat\&logo=microsoft-sql-server)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

* **JWT Authentication**

  * User Login
  * Admin Login
* **Menu Management**

  * Add new items with photo upload (Admin)
  * Delete items (Admin)
  * Public GET for all items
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
| Database       | Microsoft SQL Server                  |
| ORM            | Entity Framework Core                 |
| Authentication | JWT                                   |
| Image Upload   | Form-Data → Saved in `wwwroot/images` |

---

## 🚀 Getting Started

### 1. Prerequisites

* ✔ .NET 10 SDK
* ✔ SQL Server (LocalDB / Express / Full)

---

### 2. Configure the Database

Open **appsettings.json**:

```json
"ConnectionStrings": {
  "DefaultConnection": "Server=(localdb)\\mssqllocaldb;Database=CoffeeShopDb;Trusted_Connection=True;"
}
```

---

### 3. Apply Migrations

```bash
dotnet ef migrations add InitialSetup
dotnet ef database update
```

---

### 4. Run the Project

```bash
dotnet run
```

API starts at:
👉 **[https://localhost:7114](https://localhost:7114)**

---

## 🔑 Admin Setup (Important)

All new registered users are created as **User**.

To promote a user to **Admin**, run:

```sql
UPDATE [User] SET Role = 'Admin' WHERE Email = 'your-email@example.com';
```

---

## 📡 API Endpoints

### 👤 Authentication

| Method | Endpoint           | Description     |
| ------ | ------------------ | --------------- |
| POST   | `/api/Register`    | Create new user |
| POST   | `/api/login/user`  | User login      |
| POST   | `/api/login/admin` | Admin login     |

---

### ☕ Products (Menu)

| Method | Endpoint             | Description                  | Auth   |
| ------ | -------------------- | ---------------------------- | ------ |
| GET    | `/api/products`      | Get all items                | Public |
| POST   | `/api/products`      | Add item (form-data + image) | Admin  |
| DELETE | `/api/products/{id}` | Delete item                  | Admin  |

---

### 🛒 Orders

| Method | Endpoint     | Description | Auth |
| ------ | ------------ | ----------- | ---- |
| POST   | `/api/order` | Place order | User |

---

## 📂 Project Structure

```
📁 Controllers/      -> All API controllers
📁 Models/           -> Entity models (User, Product, Order)
📁 Data/             -> DbContext class
📁 wwwroot/images/   -> Uploaded product images
appsettings.json     -> Config & Connection string
Program.cs           -> Middleware + JWT config
```

---

