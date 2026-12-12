# Database Schema to DRF API Mapping (`API_SCHEMA_MAPPING.md`)

Source of Truth: MySQL database `online_shopping` (8 tables).

---

## Entity Relationships Summary
- `users` **1 → N** `orders` (`orders.user_id → users.user_id`)
- `users` **1 → 1 / N** `carts` (`carts.user_id → users.user_id`)
- `carts` **1 → N** `cart_items` (`cart_items.cart_id → carts.cart_id`)
- `products` **1 → N** `cart_items` (`cart_items.product_id → products.product_id`)
- `categories` **1 → N** `products` (`products.category_id → categories.category_id`)
- `orders` **1 → N** `order_items` (`order_items.order_id → orders.order_id`)
- `products` **1 → N** `order_items` (`order_items.product_id → products.product_id`)
- `orders` **1 → 1** `payments` (`payments.order_id → orders.order_id`)

---

## Table-by-Table Mapping

| Table | Primary Key | Foreign Keys / Constraints | Sensitivity | Mapped DRF Endpoints |
|---|---|---|---|---|
| `users` | `user_id` | `email` (Unique), `role` (`customer`, `admin`), `password_hash` (Write-only, never exposed) | High | `POST /api/v1/auth/register/`, `POST /api/v1/auth/login/`, `GET /api/v1/auth/me/`, `GET /api/v1/admin/customers/` |
| `categories` | `category_id` | `category_name` (`NOT NULL`) | Public Read / Admin Write | `GET /api/v1/categories/`, `POST /api/v1/admin/categories/`, `PUT /api/v1/admin/categories/{id}/`, `DELETE /api/v1/admin/categories/{id}/` |
| `products` | `product_id` | `category_id → categories.category_id` | Public Read / Admin Write | `GET /api/v1/products/`, `GET /api/v1/products/{id}/`, `GET/POST /api/v1/admin/products/`, `PUT/PATCH/DELETE /api/v1/admin/products/{id}/` |
| `carts` | `cart_id` | `user_id → users.user_id` | Private (`IsOwner`) | `GET /api/v1/cart/` *(Proposed)* |
| `cart_items` | `cart_item_id` | `cart_id → carts.cart_id`, `product_id → products.product_id` | Private (`IsOwner`) | `POST /api/v1/cart/items/`, `PATCH /api/v1/cart/items/{id}/`, `DELETE /api/v1/cart/items/{id}/` *(Proposed)* |
| `orders` | `order_id` | `order_number` (Unique), `user_id → users.user_id`, `order_status` ENUM | Private (`IsOwner`) / Admin | `POST /api/v1/orders/`, `GET /api/v1/orders/`, `GET /api/v1/orders/{id}/`, `GET /api/v1/admin/orders/`, `PATCH /api/v1/admin/orders/{id}/` |
| `order_items` | `order_item_id` | `order_id → orders.order_id`, `product_id → products.product_id` | Nested inside `orders` | Nested read/write via `/api/v1/orders/` and `/api/v1/orders/{id}/` |
| `payments` | `payment_id` | `order_id → orders.order_id`, `payment_method` ENUM, `payment_status` ENUM | Private (`IsOwner`) / Public Config | `GET /api/v1/payments/config/`, nested in `POST/GET /api/v1/orders/` |
