
# ShopZone API Documentation

Base URL: http://localhost:5000/api

## Authentication
POST /auth/register
POST /auth/login

## Users
GET /users/:id
PUT /users/:id

## Categories
GET /categories
POST /categories

## Products
GET /products
GET /products/:id
POST /products
PUT /products/:id
DELETE /products/:id

## Cart
GET /cart/:userId
POST /cart/items
PUT /cart/items/:cartItemId
DELETE /cart/items/:cartItemId

## Orders
POST /orders
GET /orders/:userId
GET /orders/details/:orderId
PUT /orders/:orderId/status

## Payments
POST /payments
GET /payments/:orderId

## Admin
GET /admin/dashboard
GET /admin/products
POST /admin/products
PUT /admin/products/:id
DELETE /admin/products/:id

## Database Mapping

users       -> Authentication and customer details
categories  -> Product categories
products    -> Product information and stock
carts       -> Customer carts
cart_items  -> Products inside carts
orders      -> Customer orders
order_items -> Products belonging to an order
payments    -> Payment records

Note: These are planned API contracts. They are not live endpoints yet.
