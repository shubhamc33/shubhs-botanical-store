# Complete DRF API Endpoint Inventory (`API_ENDPOINTS.md`)

All endpoints follow Django REST Framework (`/api/v1/`) conventions with trailing slashes, standard HTTP status codes, and JWT Bearer authentication.

---

## Module 1: Authentication & Profile (`/api/v1/auth/`)

### 1. `POST /api/v1/auth/register/` *(Existing as `/api/auth/register`)*
- **Purpose:** Register a new customer account.
- **DB Tables:** `users`
- **Required Fields:** `name`, `email`, `password` (min 8 chars)
- **Optional Fields:** `phone`
- **Query Params:** None
- **Expected Response (`201 Created`):** `{ "message": "Account created successfully.", "access": "<jwt>", "refresh": "<jwt>", "user": { "user_id": 1, "name": "...", "email": "...", "role": "customer" } }`
- **Status Codes:** `201`, `400`, `409`
- **Permissions:** `AllowAny`

### 2. `POST /api/v1/auth/login/` *(Existing as `/api/auth/login`)*
- **Purpose:** Authenticate user and issue JWT tokens.
- **DB Tables:** `users`
- **Required Fields:** `email`, `password`
- **Expected Response (`200 OK`):** `{ "message": "Welcome back.", "access": "<jwt>", "refresh": "<jwt>", "user": { "user_id": 1, "name": "...", "email": "...", "role": "customer|admin" } }`
- **Status Codes:** `200`, `401`
- **Permissions:** `AllowAny`

### 3. `GET /api/v1/auth/me/` *(Existing as `/api/auth/me`)*
- **Purpose:** Retrieve current authenticated user's profile.
- **DB Tables:** `users`
- **Expected Response (`200 OK`):** `{ "user_id": 1, "name": "...", "email": "...", "phone": "...", "role": "...", "created_at": "..." }`
- **Status Codes:** `200`, `401`, `404`
- **Permissions:** `IsAuthenticated`

### 4. `POST /api/v1/auth/token/refresh/` *(Proposed)*
- **Purpose:** Issue a new JWT access token from a valid refresh token.
- **Required Fields:** `refresh`
- **Status Codes:** `200`, `401`
- **Permissions:** `AllowAny`

### 5. `POST /api/v1/auth/logout/` *(Proposed)*
- **Purpose:** Blacklist refresh token on sign-out.
- **Required Fields:** `refresh`
- **Status Codes:** `204`, `400`, `401`
- **Permissions:** `IsAuthenticated`

---

## Module 2: Catalogue & Categories (`/api/v1/products/`, `/api/v1/categories/`)

### 6. `GET /api/v1/products/` *(Existing as `/api/products`)*
- **Purpose:** List all living plants with care guide, gift, and space metadata.
- **DB Tables:** `products`, `categories`
- **Query Params:** `category`, `search`, `difficulty`, `gift_collection`, `space`, `ordering` (`price`, `-price`, `product_name`), `page`, `page_size`
- **Expected Response (`200 OK`):** `{ "count": 30, "next": null, "previous": null, "results": [ { "product_id": 1, "product_name": "...", "botanical_name": "...", "price": "1899.00", "stock": 24, "category_name": "...", "sunlight": "...", "watering": "...", "soil": "...", "humidity": "...", "difficulty": "...", "common_mistakes": "...", "seasonal_tips": "...", "gift_collections": "...", "space_categories": "...", "image_url": "..." } ] }`
- **Status Codes:** `200`
- **Permissions:** `AllowAny`

### 7. `GET /api/v1/products/{id}/` *(Existing as `/api/products/:id`)*
- **Purpose:** Retrieve single plant details and care guide.
- **DB Tables:** `products`, `categories`
- **Status Codes:** `200`, `404`
- **Permissions:** `AllowAny`

### 8. `GET /api/v1/categories/` *(Existing as `/api/categories`)*
- **Purpose:** List all plant categories.
- **DB Tables:** `categories`
- **Status Codes:** `200`
- **Permissions:** `AllowAny`

---

## Module 3: Server-Side Cart (`/api/v1/cart/`) *(Proposed — DB tables exist, endpoints missing)*

### 9. `GET /api/v1/cart/`
- **Purpose:** Retrieve authenticated customer's persisted cart and items.
- **DB Tables:** `carts`, `cart_items`, `products`
- **Status Codes:** `200`, `401`
- **Permissions:** `IsAuthenticated`

### 10. `POST /api/v1/cart/items/`
- **Purpose:** Add a plant to the customer's persisted cart (validating stock).
- **DB Tables:** `carts`, `cart_items`, `products`
- **Required Fields:** `product_id`, `quantity`
- **Status Codes:** `201`, `400`, `401`, `404`
- **Permissions:** `IsAuthenticated`

### 11. `PATCH /api/v1/cart/items/{id}/`
- **Purpose:** Update cart item quantity.
- **DB Tables:** `cart_items`, `products`
- **Required Fields:** `quantity`
- **Status Codes:** `200`, `400`, `401`, `404`
- **Permissions:** `IsAuthenticated` (`IsOwner`)

### 12. `DELETE /api/v1/cart/items/{id}/`
- **Purpose:** Remove item from cart.
- **DB Tables:** `cart_items`
- **Status Codes:** `204`, `401`, `404`
- **Permissions:** `IsAuthenticated` (`IsOwner`)

---

## Module 4: Orders & Payments (`/api/v1/orders/`, `/api/v1/payments/`)

### 13. `POST /api/v1/orders/` *(Existing as `/api/orders`)*
- **Purpose:** Atomically create order, compute DB totals, deduct stock, generate unique `order_number`, and create payment record.
- **DB Tables:** `orders`, `order_items`, `payments`, `products`
- **Required Fields:** `shipping_address` (min 10 chars), `payment_method` (`cash_on_delivery`), `items` (`[{ product_id, quantity }]`)
- **Optional Fields:** `gift_wrap` (boolean), `gift_message` (string)
- **Expected Response (`201 Created`):** `{ "message": "...", "order_id": 5, "order_number": "SHB-20261212-XXXXXX", "total_amount": 1899.00, "payment_method": "cash_on_delivery", "payment_status": "pending", "order_status": "confirmed" }`
- **Status Codes:** `201`, `400`, `401`, `409` (insufficient stock)
- **Permissions:** `IsAuthenticated`

### 14. `GET /api/v1/orders/` *(Existing as `/api/orders/mine`)*
- **Purpose:** List authenticated customer's orders with items and tracking status.
- **DB Tables:** `orders`, `order_items`, `payments`, `products`
- **Query Params:** `status`, `page`
- **Status Codes:** `200`, `401`
- **Permissions:** `IsAuthenticated`

### 15. `GET /api/v1/orders/{id}/` *(Proposed)*
- **Purpose:** Retrieve single order detail & tracking timeline by `order_id` or `order_number`.
- **DB Tables:** `orders`, `order_items`, `payments`, `products`
- **Status Codes:** `200`, `401`, `403`, `404`
- **Permissions:** `IsAuthenticated` (`IsOwner`)

### 16. `GET /api/v1/payments/config/` *(Existing as `/api/payments/config`)*
- **Purpose:** Return active payment methods configuration.
- **Status Codes:** `200`
- **Permissions:** `AllowAny`

---

## Module 5: Admin Studio (`/api/v1/admin/`)

### 17. `GET /api/v1/admin/dashboard/` *(Existing)*
- **Purpose:** Return store KPIs (`total_products`, `units_in_stock`, `total_orders`, `total_sales`, `total_customers`, `low_stock_count`, `out_of_stock_count`, alert lists).
- **DB Tables:** `products`, `orders`, `users`
- **Status Codes:** `200`, `401`, `403`
- **Permissions:** `IsAdminUser`

### 18. `GET /api/v1/admin/products/` & `POST /api/v1/admin/products/` *(Existing)*
- **Purpose:** List/search all products or create a new plant with care/gift/space fields.
- **DB Tables:** `products`, `categories`
- **Status Codes:** `200` / `201`, `400`, `401`, `403`
- **Permissions:** `IsAdminUser`

### 19. `PUT/PATCH/DELETE /api/v1/admin/products/{id}/` *(Existing PUT/DELETE; Proposed PATCH)*
- **Purpose:** Update or delete a plant.
- **DB Tables:** `products`
- **Status Codes:** `200` / `204`, `400`, `401`, `403`, `404`, `409`
- **Permissions:** `IsAdminUser`

### 20. `POST/PUT/DELETE /api/v1/admin/categories/` & `/{id}/` *(Existing POST/DELETE; Proposed PUT)*
- **Purpose:** Manage plant categories.
- **DB Tables:** `categories`
- **Status Codes:** `201` / `200` / `204`, `400`, `401`, `403`, `409`
- **Permissions:** `IsAdminUser`

### 21. `GET /api/v1/admin/orders/` & `PATCH /api/v1/admin/orders/{id}/` *(Existing)*
- **Purpose:** List/search all orders and update `order_status` (`pending`, `confirmed`, `processing`, `shipped`, `out_for_delivery`, `delivered`, `cancelled`).
- **DB Tables:** `orders`, `users`, `payments`
- **Status Codes:** `200`, `400`, `401`, `403`, `404`
- **Permissions:** `IsAdminUser`

### 22. `GET /api/v1/admin/customers/` *(Existing)*
- **Purpose:** List all customer accounts (excluding `password_hash`).
- **DB Tables:** `users`
- **Status Codes:** `200`, `401`, `403`
- **Permissions:** `IsAdminUser`
