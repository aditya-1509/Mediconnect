# Pharmacy Cart API Documentation

## Base URL
```
http://localhost:8996/api/pharmacy
```

## Authentication
All cart endpoints require JWT authentication via the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

To obtain a token, use the login endpoint:
```bash
POST http://localhost:8996/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "your_password"
}
```

---

## Endpoints

### 1. Get Medicines List
Get all available medicines with optional filtering.

**Endpoint**: `GET /medicines`

**Authentication**: Not required (public)

**Query Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `category` | string | No | Filter by category (e.g., "Pain Relief") |
| `search` | string | No | Search in name or category |
| `page` | number | No | Page number (default: 1) |
| `limit` | number | No | Items per page (default: 20) |

**Example Request**:
```bash
curl http://localhost:8996/api/pharmacy/medicines?category=Pain%20Relief&limit=10
```

**Example Response** (200 OK):
```json
{
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "name": "Paracetamol 500mg (Strip of 10)",
      "sku": "MED-PARA-500-10",
      "category": "Pain Relief",
      "price": 60,
      "description": "Effective relief from fever, headache, and body pain.",
      "stock": 150,
      "image": "/images/medicines/paracetamol.png",
      "rating": 4.8,
      "inStock": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 21,
    "totalPages": 3
  }
}
```

---

### 2. Get Cart
Retrieve the current user's cart with all items and totals.

**Endpoint**: `GET /cart`

**Authentication**: Required

**Example Request**:
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:8996/api/pharmacy/cart
```

**Example Response** (200 OK):
```json
{
  "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "items": [
    {
      "cartItemId": "65a1b2c3d4e5f6g7h8i9j0k2",
      "productId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "name": "Paracetamol 500mg (Strip of 10)",
      "price": 60.00,
      "currentPrice": 60.00,
      "priceChanged": false,
      "quantity": 2,
      "subtotal": 120.00,
      "imageUrl": "/images/medicines/paracetamol.png",
      "stock": 150,
      "inStock": true
    },
    {
      "cartItemId": "65a1b2c3d4e5f6g7h8i9j0k4",
      "productId": "65a1b2c3d4e5f6g7h8i9j0k5",
      "name": "Vitamin C 500mg (Bottle of 30)",
      "price": 250.00,
      "currentPrice": 250.00,
      "priceChanged": false,
      "quantity": 1,
      "subtotal": 250.00,
      "imageUrl": "/images/medicines/vitamin-c.png",
      "stock": 100,
      "inStock": true
    }
  ],
  "subtotal": 370.00,
  "deliveryCharges": 20.00,
  "total": 390.00,
  "itemCount": 2
}
```

**Empty Cart Response** (200 OK):
```json
{
  "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "items": [],
  "subtotal": 0,
  "deliveryCharges": 0,
  "total": 0,
  "itemCount": 0
}
```

---

### 3. Add Item to Cart
Add a new item to the cart or increment quantity if it already exists.

**Endpoint**: `POST /cart`

**Authentication**: Required

**Request Body**:
```json
{
  "productId": "65a1b2c3d4e5f6g7h8i9j0k3",
  "quantity": 2
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `productId` | string | Yes | Valid MongoDB ObjectId |
| `quantity` | number | Yes | Integer, 1-20 |

**Example Request**:
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId": "65a1b2c3d4e5f6g7h8i9j0k3", "quantity": 2}' \
  http://localhost:8996/api/pharmacy/cart
```

**Success Response** (201 Created or 200 OK):
Returns the updated full cart (same format as GET /cart)

**Error Responses**:

**400 Bad Request** - Invalid input:
```json
{
  "message": "Product ID and quantity are required"
}
```

**400 Bad Request** - Quantity exceeds limit:
```json
{
  "message": "Maximum quantity per product is 20"
}
```

**400 Bad Request** - Out of stock:
```json
{
  "message": "Product out of stock or insufficient stock",
  "availableStock": 5
}
```

**404 Not Found** - Product doesn't exist:
```json
{
  "message": "Product not found"
}
```

**401 Unauthorized** - No token or invalid token:
```json
{
  "message": "Not authorized, no token"
}
```

---

### 4. Update Cart Item Quantity
Update the quantity of a specific cart item.

**Endpoint**: `PUT /cart/:cartItemId`

**Authentication**: Required

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `cartItemId` | string | MongoDB ObjectId of the cart item |

**Request Body**:
```json
{
  "quantity": 5
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `quantity` | number | Yes | Integer, 1-20 |

**Example Request**:
```bash
curl -X PUT \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"quantity": 5}' \
  http://localhost:8996/api/pharmacy/cart/65a1b2c3d4e5f6g7h8i9j0k2
```

**Success Response** (200 OK):
Returns the updated full cart

**Error Responses**:

**400 Bad Request** - Invalid quantity:
```json
{
  "message": "Quantity must be a positive integer"
}
```

**400 Bad Request** - Not enough stock:
```json
{
  "message": "Not enough stock available",
  "availableStock": 3
}
```

**404 Not Found** - Cart item not found:
```json
{
  "message": "Cart item not found"
}
```

---

### 5. Remove Cart Item
Remove a specific item from the cart.

**Endpoint**: `DELETE /cart/:cartItemId`

**Authentication**: Required

**URL Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `cartItemId` | string | MongoDB ObjectId of the cart item |

**Example Request**:
```bash
curl -X DELETE \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:8996/api/pharmacy/cart/65a1b2c3d4e5f6g7h8i9j0k2
```

**Success Response** (200 OK):
Returns the updated cart (other items remain)

**Error Response**:
**404 Not Found**:
```json
{
  "message": "Cart item not found"
}
```

---

### 6. Clear Cart
Remove all items from the cart.

**Endpoint**: `DELETE /cart`

**Authentication**: Required

**Example Request**:
```bash
curl -X DELETE \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  http://localhost:8996/api/pharmacy/cart
```

**Success Response** (200 OK):
```json
{
  "userId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "items": [],
  "subtotal": 0,
  "deliveryCharges": 0,
  "total": 0,
  "itemCount": 0
}
```

---

### 7. Merge Guest Cart
Merge guest cart items (from localStorage) with the user's server cart after login.

**Endpoint**: `POST /cart/merge`

**Authentication**: Required

**Request Body**:
```json
{
  "items": [
    {
      "productId": "65a1b2c3d4e5f6g7h8i9j0k3",
      "quantity": 2
    },
    {
      "productId": "65a1b2c3d4e5f6g7h8i9j0k5",
      "quantity": 1
    }
  ]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `items` | array | Yes | Array of cart items |
| `items[].productId` | string | Yes | Product MongoDB ObjectId |
| `items[].quantity` | number | Yes | Integer, 1-20 |

**Example Request**:
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"productId": "65a1b2c3d4e5f6g7h8i9j0k3", "quantity": 2},
      {"productId": "65a1b2c3d4e5f6g7h8i9j0k5", "quantity": 1}
    ]
  }' \
  http://localhost:8996/api/pharmacy/cart/merge
```

**Success Response** (200 OK):
Returns the merged cart with all items

**Behavior**:
- Invalid items are skipped (no error thrown)
- If product already exists in cart, quantities are summed (capped at 20 and available stock)
- If product is out of stock, it's skipped
- Items are added at the current price

---

## Business Rules

### Delivery Charges
- Orders < ₹500: ₹20 delivery charge
- Orders ≥ ₹500: FREE delivery

### Quantity Limits
- Minimum: 1
- Maximum: 20 per product

### Stock Validation
- Stock is checked before adding or updating cart items
- If requested quantity > available stock, request is rejected with error

### Price Tracking
- Price at the time of adding to cart is saved (`priceAtAdd`)
- Current price is also provided in responses
- `priceChanged` flag indicates if price has changed since adding

---

## Error Handling

All endpoints return appropriate HTTP status codes:

| Status Code | Meaning |
|-------------|---------|
| 200 | Success (for GET, PUT, DELETE) |
| 201 | Created (for POST when new item added) |
| 400 | Bad Request (validation errors, stock issues) |
| 401 | Unauthorized (missing or invalid token) |
| 403 | Forbidden (insufficient permissions) |
| 404 | Not Found (product or cart item doesn't exist) |
| 500 | Internal Server Error |

All error responses follow this format:
```json
{
  "message": "Error description",
  "additionalField": "optional extra info"
}
```

---

## Postman Collection

### Import these requests into Postman:

**Environment Variables**:
- `base_url`: `http://localhost:8996/api/pharmacy`
- `token`: Your JWT token from login

**Collection**:
```json
{
  "info": {
    "name": "Pharmacy Cart API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Get Medicines",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/medicines?category=Pain Relief",
          "host": ["{{base_url}}"],
          "path": ["medicines"],
          "query": [{"key": "category", "value": "Pain Relief"}]
        }
      }
    },
    {
      "name": "Get Cart",
      "request": {
        "method": "GET",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"}
        ],
        "url": "{{base_url}}/cart"
      }
    },
    {
      "name": "Add to Cart",
      "request": {
        "method": "POST",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"},
          {"key": "Content-Type", "value": "application/json"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"productId\": \"PRODUCT_ID_HERE\", \"quantity\": 2}"
        },
        "url": "{{base_url}}/cart"
      }
    },
    {
      "name": "Update Cart Item",
      "request": {
        "method": "PUT",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"},
          {"key": "Content-Type", "value": "application/json"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"quantity\": 5}"
        },
        "url": "{{base_url}}/cart/CART_ITEM_ID_HERE"
      }
    },
    {
      "name": "Remove Cart Item",
      "request": {
        "method": "DELETE",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"}
        ],
        "url": "{{base_url}}/cart/CART_ITEM_ID_HERE"
      }
    },
    {
      "name": "Clear Cart",
      "request": {
        "method": "DELETE",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"}
        ],
        "url": "{{base_url}}/cart"
      }
    },
    {
      "name": "Merge Guest Cart",
      "request": {
        "method": "POST",
        "header": [
          {"key": "Authorization", "value": "Bearer {{token}}"},
          {"key": "Content-Type", "value": "application/json"}
        ],
        "body": {
          "mode": "raw",
          "raw": "{\"items\": [{\"productId\": \"PRODUCT_ID\", \"quantity\": 1}]}"
        },
        "url": "{{base_url}}/cart/merge"
      }
    }
  ]
}
```

Save this as `pharmacy-cart-api.postman_collection.json` and import into Postman.
