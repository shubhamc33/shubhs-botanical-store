# API Gap & Consistency Report (`API_GAP_REPORT.md`)

Audit comparing the **existing frontend**, **`js/api/endpoints.md`**, **current Express routes**, and **target DRF `/api/v1/` specification** against the `online_shopping` MySQL schema.

---

## 1. Missing Endpoints (Schema Exists, No Live API)
1. **Server-Side Cart (`carts`, `cart_items` tables):**
   - `GET /api/v1/cart/`
   - `POST /api/v1/cart/items/`
   - `PATCH /api/v1/cart/items/{id}/`
   - `DELETE /api/v1/cart/items/{id}/`
   - *Current behavior:* Frontend stores cart in `localStorage` (`shopCart`). Adding these endpoints enables cross-device cart persistence for logged-in users.
2. **JWT Refresh & Logout:**
   - `POST /api/v1/auth/token/refresh/`
   - `POST /api/v1/auth/logout/`
3. **Single Order Detail & Tracking:**
   - `GET /api/v1/orders/{id}/` (currently only `GET /api/orders/mine` returns all orders).
4. **Customer Profile Update:**
   - `PATCH /api/v1/auth/me/` (to update name/phone).

## 2. Incomplete CRUD Operations
- **`categories`:** Has `GET`, `POST`, `DELETE`; missing `PUT/PATCH /api/v1/admin/categories/{id}/` for renaming categories.
- **`products` (Admin):** Has `GET`, `POST`, `PUT`, `DELETE`; missing `PATCH /api/v1/admin/products/{id}/` for partial stock-only updates.
- **`orders` (Customer):** Has `POST`, `GET` (list); missing `GET /api/v1/orders/{id}/` and customer-initiated cancellation (`POST /api/v1/orders/{id}/cancel/`) while status is `pending`/`confirmed`.

## 3. Inconsistent / Outdated Documentation (`js/api/endpoints.md`)
- `js/api/endpoints.md` lists legacy ShopZone planned contracts (`/users/:id`, `/orders/:userId`, `/orders/details/:orderId`, `PUT /orders/:orderId/status`, `POST /payments`) that do **not** match the actual frontend calls (`/auth/me`, `/orders/mine`, `/admin/orders/:id`, `/payments/config`).
- **Recommendation:** Retire `js/api/endpoints.md` or replace it with `API_ENDPOINTS.md` when migrating to Django REST Framework `/api/v1/`.

## 4. Missing Server-Side Filtering & Pagination
- `GET /api/products` currently returns all 30 rows unpaginated; filtering by `category`, `search`, `difficulty`, `gift_collection`, and `space` is done client-side in `js/store.js`, `care-guide.html`, `gifts.html`, and `spaces.html`.
- In DRF, enable `DjangoFilterBackend`, `SearchFilter`, `OrderingFilter`, and `PageNumberPagination` on `GET /api/v1/products/` and `GET /api/v1/admin/orders/`.

## 5. Summary Metrics
- **Frontend Pages Analyzed:** 12 HTML pages + 9 JS modules
- **Database Tables Analyzed:** 8 (`users`, `categories`, `products`, `carts`, `cart_items`, `orders`, `order_items`, `payments`)
- **Existing Implemented Endpoints:** 16
- **Total Target DRF Endpoints:** 22
- **Missing Endpoints:** 6 (4 Cart + 2 Auth Refresh/Logout + Single Order Detail / Category Rename)
- **Estimated Current CRUD Coverage:** ~73% (16 / 22 target endpoints)
