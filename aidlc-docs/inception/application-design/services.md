# Service Layer Design

## Service Architecture Overview

```
+------------------+     +------------------+     +------------------+
|   React Frontend |---->|  FastAPI Backend  |---->|      MySQL       |
|  (Customer/Admin)|<-SSE|   (Single App)   |     |    Database      |
+------------------+     +------------------+     +------------------+
                              |
                              +---->  AWS S3 (Image Storage)
```

## Service Responsibilities

### AuthService
- **Responsibility**: Authentication and authorization
- **Orchestration**:
  - Admin login: validate credentials -> check rate limit -> issue JWT
  - Table login: validate credentials -> find/create session -> issue JWT
- **Dependencies**: Store model, TableInfo model, JWTManager, RateLimiter

### MenuService
- **Responsibility**: Menu and category CRUD operations
- **Orchestration**:
  - Create menu: validate fields -> upload image (if provided) -> save to DB
  - Update menu: validate -> update DB -> invalidate cache if any
- **Dependencies**: MenuItem model, Category model, UploadService

### OrderService
- **Responsibility**: Core order lifecycle management
- **Orchestration**:
  - Create order: validate items -> create order + items -> update daily stats -> broadcast SSE event
  - Update status: validate transition -> update DB -> broadcast SSE event
  - Delete order: remove from DB -> recalculate table total -> broadcast SSE event
  - Archive: move orders to history tables -> reset table state
- **Dependencies**: Order model, OrderItem model, OrderHistory model, StatsService, SSEService

### TableService
- **Responsibility**: Table and session lifecycle
- **Orchestration**:
  - Complete session: archive orders (via OrderService) -> reset table -> clear session
- **Dependencies**: TableInfo model, TableSession model, OrderService

### ComboService
- **Responsibility**: Secret combo management and detection
- **Orchestration**:
  - Check cart: get active combos -> compare cart items against combo requirements -> return matches
  - Cart matching algorithm: for each active combo, check if all required item IDs are present in cart
- **Dependencies**: SecretCombo model, SecretComboItem model

### MusicService
- **Responsibility**: Music request queue management
- **Orchestration**:
  - Create request: check existing pending request for table -> create if none -> broadcast SSE
  - Approve/dismiss: update status -> broadcast SSE
- **Dependencies**: MusicRequest model, SSEService

### SSEService
- **Responsibility**: Real-time event broadcasting
- **Orchestration**:
  - Manages in-memory subscriber lists (per store, per table)
  - Broadcasts events using asyncio queues
  - Handles client connect/disconnect
- **Dependencies**: None (standalone event bus)
- **Event Types**:
  - `new_order`: New order created
  - `order_status_changed`: Order status updated
  - `order_deleted`: Order removed
  - `music_request`: New music request
  - `session_completed`: Table session ended

### UploadService
- **Responsibility**: File upload to S3
- **Orchestration**:
  - Receive file -> validate type/size -> upload to S3 -> return URL
- **Dependencies**: S3Client

### StatsService
- **Responsibility**: Daily sales count tracking
- **Orchestration**:
  - Uses database query (COUNT per menu_id WHERE date = today)
  - Called by OrderService on order creation
- **Dependencies**: Order model, OrderItem model

## Service Interaction Flow

### Order Creation Flow
```
Customer UI -> order_router -> OrderService.create_order()
  -> Validate order items exist
  -> Create Order + OrderItems in DB
  -> StatsService.increment_sales() for each item
  -> SSEService.broadcast_order_event("new_order", order_data)
  -> Return OrderResponse with order_number
```

### Table Session Complete Flow
```
Admin UI -> table_router -> TableService.complete_session()
  -> OrderService.archive_session_orders(table_id, session_id)
    -> Move Orders to OrderHistory
    -> Move OrderItems to OrderHistoryItems
    -> Delete original Orders and OrderItems
  -> Reset TableSession
  -> SSEService.broadcast_table_event("session_completed")
  -> Return SuccessResponse
```

### Secret Combo Check Flow
```
Customer UI -> combo_router -> ComboService.check_cart()
  -> Get all active SecretCombos with their items
  -> For each combo: check if ALL required item IDs are in cart
  -> Return list of matched combos with bonus item details
```

### SSE Connection Flow
```
Admin UI -> sse_router -> SSEService.subscribe_orders(store_id)
  -> Create asyncio Queue for this subscriber
  -> Yield events from queue as SSE format
  -> On disconnect: remove subscriber from list
```
