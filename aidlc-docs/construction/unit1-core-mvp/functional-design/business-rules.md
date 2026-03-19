# Business Rules - Unit 1: Core MVP

## 1. Authentication Rules

| Rule ID | Rule | Enforcement |
|---|---|---|
| AUTH-01 | Admin password must be hashed with bcrypt (cost factor 12) | AuthService |
| AUTH-02 | Table password must be hashed with bcrypt (cost factor 12) | AuthService |
| AUTH-03 | JWT tokens expire after 16 hours | JWTManager |
| AUTH-04 | Login rate limit: max 5 attempts per 60 seconds per identifier | RateLimiter |
| AUTH-05 | Rate limit key format: `login:{store_id}:{identifier}` | RateLimiter |
| AUTH-06 | Admin endpoints require JWT with role="admin" | Middleware |
| AUTH-07 | Table endpoints require JWT with role="table" | Middleware |
| AUTH-08 | Public endpoints: menu listing, categories, daily stats | Router config |

## 2. Table & Session Rules

| Rule ID | Rule | Enforcement |
|---|---|---|
| TBL-01 | Table number must be unique per store | DB unique constraint |
| TBL-02 | Only one active session per table at any time | TableService |
| TBL-03 | Session starts implicitly on first order (or on table login if no active session) | AuthService |
| TBL-04 | Session ends explicitly via admin "Complete Session" action | TableService |
| TBL-05 | On session complete: all orders archived, table reset to empty | TableService |
| TBL-06 | Completed session cannot be reopened | TableService |
| TBL-07 | Table password minimum length: 4 characters | Validation |

## 3. Order Rules

| Rule ID | Rule | Enforcement |
|---|---|---|
| ORD-01 | Orders can only be placed on active sessions | OrderService |
| ORD-02 | Order must have at least 1 item | OrderService |
| ORD-03 | Order item quantity must be >= 1 | Validation |
| ORD-04 | Order number format: ORD-{YYYYMMDD}-{3-digit-seq} | OrderService |
| ORD-05 | Order number is globally unique | DB unique constraint |
| ORD-06 | Status transitions: pending->preparing->completed only | OrderService |
| ORD-07 | No backward status transitions allowed | OrderService |
| ORD-08 | Order total = SUM(item.quantity * item.unit_price) | OrderService |
| ORD-09 | OrderItem stores price snapshot at order time | OrderService |
| ORD-10 | Menu item name is snapshotted at order time | OrderService |
| ORD-11 | Only admin can change order status | Auth middleware |
| ORD-12 | Only admin can delete orders | Auth middleware |
| ORD-13 | Deleting an order triggers total recalculation | OrderService |
| ORD-14 | New orders broadcast SSE within 2 seconds | SSEService |

## 4. Menu Rules

| Rule ID | Rule | Enforcement |
|---|---|---|
| MNU-01 | Menu item name is required | Validation |
| MNU-02 | Menu item price is required, must be >= 0 | Validation |
| MNU-03 | Menu item category_id is required and must exist | Validation |
| MNU-04 | Category name must be unique per store | DB unique constraint |
| MNU-05 | Menu deletion is soft-delete (is_active=false) | MenuService |
| MNU-06 | Inactive menu items are not shown to customers | MenuService |
| MNU-07 | Display order defaults to MAX+1 within category | MenuService |
| MNU-08 | Image upload: allowed types jpg, jpeg, png, gif, webp | UploadService |
| MNU-09 | Image upload: max size 5MB | UploadService |
| MNU-10 | Image filename: UUID-based to prevent collisions | UploadService |

## 5. SSE Rules

| Rule ID | Rule | Enforcement |
|---|---|---|
| SSE-01 | Admin receives all store-level order events | SSEService |
| SSE-02 | Customer receives only their table's events | SSEService |
| SSE-03 | Events delivered within 2 seconds of trigger | SSEService |
| SSE-04 | Client auto-reconnects on connection drop | Frontend EventSource |
| SSE-05 | Disconnected subscribers cleaned from memory | SSEService |

## 6. Validation Summary

### Pydantic Schema Validation

| Schema | Required Fields | Constraints |
|---|---|---|
| AdminLoginRequest | store_id, username, password | All non-empty strings |
| TableLoginRequest | store_id, table_number, password | store_id >0, table_number >0 |
| MenuItemCreate | name, price, category_id | price >=0, name max 100 chars |
| MenuItemUpdate | (all optional) | Same constraints as create |
| OrderCreate | table_id, session_id, items | items non-empty list |
| OrderItemCreate | menu_item_id, quantity | quantity >=1 |
| OrderStatusUpdate | status | Must be valid enum value |
| TableCreate | table_number, password | table_number >0, password min 4 chars |
| CategoryCreate | name | Non-empty, max 50 chars |
