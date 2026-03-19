# Business Logic Model - Unit 1: Core MVP

## 1. Authentication Flows

### 1.1 Admin Login Flow
```
Input: store_id, username, password
  1. Check rate limit for (store_id + username) -> reject if exceeded
  2. Find Store by store_id -> 404 if not found
  3. Verify username matches -> 401 if not
  4. Verify password with bcrypt -> 401 if not
  5. Generate JWT token (payload: store_id, role="admin", exp=16h)
  6. Return access_token
```

### 1.2 Table Login Flow
```
Input: store_id, table_number, password
  1. Check rate limit for (store_id + table_number) -> reject if exceeded
  2. Find TableInfo by (store_id, table_number) -> 404 if not found
  3. Verify password with bcrypt -> 401 if not
  4. Find active TableSession for table_id
     - If exists: reuse session
     - If not exists: create new TableSession (is_active=true)
  5. Generate JWT token (payload: store_id, table_id, session_id, role="table", exp=16h)
  6. Return access_token, table_id, session_id
```

### 1.3 JWT Token Structure
```json
{
  "store_id": 1,
  "table_id": 5,          // only for table tokens
  "session_id": 12,       // only for table tokens
  "role": "admin|table",
  "exp": 1710900000       // 16 hours from issue
}
```

### 1.4 Rate Limiting
- Key: `login:{store_id}:{identifier}` (identifier = username or table_number)
- Limit: 5 attempts per 60 seconds
- Storage: In-memory dict with TTL
- On exceed: Return 429 with retry-after seconds

---

## 2. Order Lifecycle

### 2.1 Create Order
```
Input: table_id, session_id, items[{menu_item_id, quantity}]
  1. Validate session is active -> 400 if not
  2. Validate all menu_item_ids exist and are active -> 400 if any invalid
  3. For each item: fetch current MenuItem price
  4. Calculate total_amount = SUM(quantity * unit_price)
  5. Generate order_number: ORD-{YYYYMMDD}-{next_seq}
  6. Create Order record (status='pending')
  7. Create OrderItem records (snapshot menu_name, unit_price)
  8. If this is the first order for the session: session is now "started"
  9. Broadcast SSE event: "new_order" to store subscribers
  10. Return order with order_number
```

### 2.2 Update Order Status
```
Input: order_id, new_status (admin only)
  1. Find Order -> 404 if not found
  2. Validate status transition:
     - pending -> preparing: OK
     - preparing -> completed: OK
     - Any other transition: 400 "Invalid status transition"
  3. Update Order.status
  4. Broadcast SSE event: "order_status_changed" to store + table subscribers
  5. Return updated order
```

### 2.3 Delete Order
```
Input: order_id (admin only)
  1. Find Order -> 404 if not found
  2. Delete OrderItems (CASCADE)
  3. Delete Order
  4. Broadcast SSE event: "order_deleted" to store + table subscribers
  5. Return success
```

### 2.4 Get Table Orders (Current Session)
```
Input: table_id, session_id
  1. Find all Orders WHERE table_id AND session_id, ORDER BY created_at DESC
  2. Include OrderItems for each order
  3. Return list
```

---

## 3. Table Session Lifecycle

### 3.1 Create/Setup Table
```
Input: table_number, password (admin only)
  1. Validate table_number is unique for store -> 409 if exists
  2. Hash password with bcrypt
  3. Create TableInfo record
  4. Return table info (no session yet)
```

### 3.2 Complete Table Session
```
Input: table_id (admin only)
  1. Find active TableSession for table_id -> 400 if no active session
  2. Archive all Orders for this session:
     a. For each Order: create OrderHistory + OrderHistoryItems (copy data)
     b. Delete original OrderItems (CASCADE via Order delete)
     c. Delete original Orders
  3. Set TableSession.is_active = false, completed_at = NOW
  4. Broadcast SSE event: "session_completed" to table subscribers
  5. Return success
```

### 3.3 Get Table Summary
```
Input: table_id
  1. Find active TableSession -> if none, return total=0, count=0
  2. Calculate: total_amount = SUM(Order.total_amount) for session
  3. Calculate: order_count = COUNT(Orders) for session
  4. Return {total_amount, order_count, session_id}
```

### 3.4 Get Past Order History
```
Input: table_id, date_from?, date_to? (admin only)
  1. Query OrderHistory WHERE table_id
  2. Apply date filter if provided (on archived_at)
  3. Include OrderHistoryItems
  4. ORDER BY archived_at DESC
  5. Return list
```

---

## 4. Menu Management

### 4.1 Create Menu Item
```
Input: name, price, description?, category_id, image_url? (admin only)
  1. Validate category_id exists -> 400 if not
  2. Validate required fields (name, price, category_id)
  3. Validate price >= 0
  4. Set display_order = MAX(display_order) + 1 within category
  5. Create MenuItem
  6. Return menu item
```

### 4.2 Update Menu Item
```
Input: menu_id, fields to update (admin only)
  1. Find MenuItem -> 404 if not found
  2. Validate fields (same rules as create)
  3. Update only provided fields
  4. Return updated menu item
```

### 4.3 Delete Menu Item
```
Input: menu_id (admin only)
  1. Find MenuItem -> 404 if not found
  2. Set is_active = false (soft delete - preserves order history references)
  3. Return success
```

### 4.4 Image Upload
```
Input: file (multipart)
  1. Validate file type (jpg, jpeg, png, gif, webp)
  2. Validate file size (<= 5MB)
  3. Generate unique filename: {uuid}.{extension}
  4. Upload to S3 bucket
  5. Return public URL
```

---

## 5. SSE Event System

### 5.1 Event Types
| Event | Payload | Subscribers |
|---|---|---|
| new_order | {order_id, table_id, order_number, items, total, status} | Store (admin) |
| order_status_changed | {order_id, table_id, order_number, new_status} | Store (admin) + Table |
| order_deleted | {order_id, table_id} | Store (admin) + Table |
| session_completed | {table_id, session_id} | Table |

### 5.2 Subscription Model
- **Store channel**: Admin subscribes with store_id. Receives all order events for the store.
- **Table channel**: Customer tablet subscribes with table_id. Receives status changes and deletions for their orders.
- Implementation: In-memory dict of asyncio.Queue per subscriber
- On client disconnect: Remove subscriber from dict
- Auto-reconnect: Client-side EventSource with retry

### 5.3 SSE Message Format
```
event: new_order
data: {"order_id": 1, "table_id": 5, "order_number": "ORD-20260319-001", ...}

event: order_status_changed
data: {"order_id": 1, "new_status": "preparing"}
```
