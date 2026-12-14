# Backend changes for the React storefront

## Status: applied

The storefront integration is already in this project:

* `Models\Product.cs`: optional `OriginNote`, `Tag`, `DairyFreeDefault`, `OptionsJson` (sizes, milks, temperatures and extras with their price changes).
* `Models\Order.cs`: `Fulfillment` (pickup/delivery), `ContactName`, `Phone`, `PickupWindow`, `Address`, `Subtotal`, `DeliveryFee`, `Tax`, `Tip`. Order items keep `Options` (readable summary) and `SelectionJson` (for reordering).
* `Data\CoffeeShopContext.cs`: column lengths and decimal precision for the new fields.
* `Controllers\StorefrontController.cs`, `Dtos\StorefrontDtos.cs`, `Services\StorefrontPricing.cs`, `Services\StorefrontMenuSeeder.cs`.
* `Program.cs` serves the built React app from `wwwroot` and keeps `/api` + `/images` on the same origin.

The `StorefrontOptions` migration is included. Apply it with:

```powershell
dotnet ef database update
```

**Run the API, then the storefront**

```powershell
dotnet run --launch-profile https
```

In Development, the **first request for the menu** adds the storefront's starter menu (9 items in 4 categories, with all their
options). It is safe to repeat: it adds what is missing and refreshes the options, origin note, tag and
dairy-free default of items that already have the same name, without touching their price, description or photo. To switch this off, add to `appsettings.Development.json`:

```json
"Seed": { "StorefrontMenu": false }
```

In production, an admin can run it once with `POST /api/storefront/seed-menu`.

If your database already has other products (for example a previous starter menu), they will show in the storefront too,
as plain items without extra options. Remove them in the admin panel if you don't want them. Items that appear in past orders can't be deleted.

## New endpoints (all under `/api/storefront`)

| Method | Path               | Who      | What                                                         |
| ------ | ------------------ | -------- | ------------------------------------------------------------ |
| GET    | `/menu`            | public   | Every item with its options, in display order                |
| POST   | `/orders`          | signed in | Place an order (see below)                                   |
| GET    | `/orders/my`       | signed in | The customer's orders, newest first, with status             |
| POST   | `/seed-menu`       | admin    | Add any missing starter items                                |

Cancelling uses the existing `POST /api/orders/{id}/cancel` (only while the order is Pending).
Admins still move orders through Preparing, Ready and Completed with the existing `PATCH /api/orders/{id}/status`.

## How an order is priced (done on the server, whatever the browser sends)

* Unit price = item price + size + milk + extras (each must be an option that item actually offers).
* Subtotal = sum of unit price x quantity.
* Delivery fee = ₹49 for delivery orders under ₹999, otherwise ₹0 (free bike-courier delivery).
* Tax = 5% GST of the subtotal. Tip = 0, 10, 15 or 20% of the subtotal.
* Everything rounds to the paisa, half up. The storefront uses the same rules, so the total it shows is the total you get.

The numbers live in `Services\StorefrontPricing.cs`.
