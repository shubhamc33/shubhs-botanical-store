# API Requirements Specification (`API_REQUIREMENTS.md`)

**Project:** Shubh's Botanical Store (`OnlineShoppingSystem`)  
**Target Architecture:** Django REST Framework (`/api/v1/`)  
**Database Source of Truth:** `online_shopping` MySQL schema (`users`, `categories`, `products`, `carts`, `cart_items`, `orders`, `order_items`, `payments`)

---

## Frontend Pages → User Actions → Required DRF Endpoints

| Frontend Page / Module | User Action | Related DB Table(s) | Required DRF Endpoint | Method | Parameters / Body | Expected Response | Auth Required |
|---|---|---|---|---|---|---|---|
| `login.html` (`js/auth.js`) | Sign in with email & password | `users` | `/api/v1/auth/login/` | `POST` | `{ email, password }` | `200 OK` `{ access, refresh, user }` | Public |
| `register.html` (`js/auth.js`) | Register new customer account | `users` | `/api/v1/auth/register/` | `POST` | `{ name, email, phone?, password }` | `201 Created` `{ access, refresh, user }` | Public |
| `admin.html`, `app.js` | Fetch current logged-in user profile | `users` | `/api/v1/auth/me/` | `GET` | — | `200 OK` `{ user_id, name, email, phone, role, created_at }` | JWT (`IsAuthenticated`) |
| `app.js` (Proposed) | Refresh expired JWT access token | `users` | `/api/v1/auth/token/refresh/` | `POST` | `{ refresh }` | `200 OK` `{ access }` | Public (Refresh Token) |
| `app.js` (Proposed) | Logout / blacklist refresh token | `users` | `/api/v1/auth/logout/` | `POST` | `{ refresh }` | `204 No Content` | JWT (`IsAuthenticated`) |
| `index.html`, `products.html` (`js/store.js`) | Browse, search, & filter all 30 plants | `products`, `categories` | `/api/v1/products/` | `GET` | Query: `?category=`, `?search=`, `?difficulty=`, `?ordering=`, `?page=` | `200 OK` Paginated list of products | Public |
| `products.html` (`openPlantModal`) | View single plant + full care guide | `products`, `categories` | `/api/v1/products/{id}/` | `GET` | Path: `id` | `200 OK` Full product + care object | Public |
| `care-guide.html` | Filter plant care by difficulty & search | `products` | `/api/v1/products/?difficulty=&search=` | `GET` | Query: `difficulty`, `search` | `200 OK` Filtered plants with care fields | Public |
| `gifts.html` | Filter plants by gift collection | `products` | `/api/v1/products/?gift_collection=` | `GET` | Query: `gift_collection` | `200 OK` Matching gift plants | Public |
| `spaces.html` | Filter plants by room / light space | `products` | `/api/v1/products/?space=` | `GET` | Query: `space` | `200 OK` Matching space plants | Public |
| `products.html`, `index.html` | Load category dropdown & filter pills | `categories` | `/api/v1/categories/` | `GET` | — | `200 OK` Array of `{ category_id, category_name }` | Public |
| `cart.html` (`js/cart.js`) *(Proposed server sync)* | Load authenticated user's server cart | `carts`, `cart_items`, `products` | `/api/v1/cart/` | `GET` | — | `200 OK` `{ cart_id, items: [...] }` | JWT (`IsAuthenticated`) |
| `cart.html`, `store.js` *(Proposed)* | Add item to server cart | `carts`, `cart_items`, `products` | `/api/v1/cart/items/` | `POST` | `{ product_id, quantity }` | `201 Created` Cart item | JWT (`IsAuthenticated`) |
| `cart.html` *(Proposed)* | Update cart item quantity | `cart_items` | `/api/v1/cart/items/{id}/` | `PATCH` | `{ quantity }` | `200 OK` Updated cart item | JWT (`IsAuthenticated`) |
| `cart.html` *(Proposed)* | Remove item from cart | `cart_items` | `/api/v1/cart/items/{id}/` | `DELETE` | Path: `id` | `204 No Content` | JWT (`IsAuthenticated`) |
| `checkout.html` (`js/checkout.js`) | Place order (server-side price & stock check) | `orders`, `order_items`, `payments`, `products` | `/api/v1/orders/` | `POST` | `{ shipping_address, payment_method, gift_wrap?, gift_message?, items: [{ product_id, quantity }] }` | `201 Created` `{ order_id, order_number, total_amount, order_status, payment_status }` | JWT (`IsAuthenticated`) |
| `orders.html` (`js/orders.js`) | View customer's order history & tracking | `orders`, `order_items`, `payments`, `products` | `/api/v1/orders/` | `GET` | Query: `?page=`, `?status=` | `200 OK` List of user's orders with items & payment | JWT (`IsAuthenticated`) |
| `orders.html` *(Proposed)* | View single order tracking details | `orders`, `order_items`, `payments` | `/api/v1/orders/{id}/` | `GET` | Path: `id` (or `order_number`) | `200 OK` Detailed order object | JWT (`IsOwner`) |
| `payment.html` (`js/payment.js`) | Fetch active payment methods config | — | `/api/v1/payments/config/` | `GET` | — | `200 OK` `{ codEnabled, upiEnabled, cardEnabled, message }` | Public |
| `admin.html` (`js/admin.js`) | View KPIs, total stock & low/out-of-stock alerts | `products`, `orders`, `users` | `/api/v1/admin/dashboard/` | `GET` | — | `200 OK` KPI counts & alert lists | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | List/search all products in studio | `products`, `categories` | `/api/v1/admin/products/` | `GET` | Query: `?search=`, `?category=` | `200 OK` Full product list | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | Create new plant + care guide | `products` | `/api/v1/admin/products/` | `POST` | Product + care + gift + space fields | `201 Created` `{ product_id, message }` | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | Full/partial update plant & stock | `products` | `/api/v1/admin/products/{id}/` | `PUT` / `PATCH` | Updated product fields | `200 OK` Updated product | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | Delete plant | `products` | `/api/v1/admin/products/{id}/` | `DELETE` | Path: `id` | `204 No Content` (or `409` if in order) | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | Create/update/delete category | `categories` | `/api/v1/admin/categories/` & `/{id}/` | `POST` / `PUT` / `DELETE` | `{ category_name }` | `201` / `200` / `204` | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | List/search all orders | `orders`, `users`, `payments` | `/api/v1/admin/orders/` | `GET` | Query: `?search=`, `?status=` | `200 OK` All orders with customer & payment | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | Update order tracking status | `orders` | `/api/v1/admin/orders/{id}/` | `PATCH` | `{ order_status }` | `200 OK` `{ order_id, order_status }` | JWT (`IsAdminUser`) |
| `admin.html` (`js/admin.js`) | View registered customers list | `users` | `/api/v1/admin/customers/` | `GET` | Query: `?search=`, `?page=` | `200 OK` Customer list (no `password_hash`) | JWT (`IsAdminUser`) |
