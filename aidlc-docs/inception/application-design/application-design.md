# Application Design - Consolidated

## Architecture Overview

Single-page React application (TypeScript) communicating with a Python FastAPI backend, backed by MySQL and AWS S3.

```
+-------------------+          +-------------------+          +--------+
|   React SPA       |   HTTP   |   FastAPI Backend  |  SQL     | MySQL  |
|   /customer/*     |--------->|   /api/*           |<-------->|   DB   |
|   /admin/*        |<---SSE---|                    |          +--------+
+-------------------+          +-------|------------+
                                       |
                                       +---------->  AWS S3
```

---

## Component Summary

### Frontend (React TypeScript)

**Customer UI** (11 components): LoginSetup, MenuPage, MenuCard, CategoryNav, CartDrawer, CartItem, OrderConfirmation, OrderSuccess, OrderHistory, SecretComboReveal, MusicRequestForm

**Admin UI** (12 components): AdminLogin, Dashboard, TableCard, OrderDetail, OrderStatusControl, TableManagement, PastOrderHistory, MenuManagement, MenuForm, SecretComboManagement, SecretComboForm, MusicRequestQueue

**Shared** (6 components): AppRouter, AuthProvider, SSEProvider, LoadingSpinner, ErrorMessage, ConfirmDialog

### Backend (Python FastAPI)

**API Routers** (9): auth, menu, order, table, combo, music, sse, upload, stats

**Services** (9): AuthService, MenuService, OrderService, TableService, ComboService, MusicService, SSEService, UploadService, StatsService

**Data Models** (12): Store, TableInfo, TableSession, Category, MenuItem, Order, OrderItem, OrderHistory, OrderHistoryItem, SecretCombo, SecretComboItem, MusicRequest

---

## Key API Endpoints

| Area | Endpoints | Auth |
|---|---|---|
| Auth | POST /api/auth/admin/login, POST /api/auth/table/login | Public |
| Menus | GET /api/menus, GET /api/menus/categories, CRUD (admin) | Mixed |
| Orders | POST /api/orders, GET /api/orders/table/{id}, PUT status, DELETE | Mixed |
| Tables | GET /api/tables, POST setup, POST complete | Admin |
| Combos | POST /api/combos/check (customer), CRUD (admin) | Mixed |
| Music | POST /api/music (customer), GET queue, approve/dismiss (admin) | Mixed |
| SSE | GET /api/sse/orders (admin), GET /api/sse/table/{id} (customer) | Auth |
| Upload | POST /api/upload/image | Admin |
| Stats | GET /api/stats/daily-sales | Public |

---

## Key Service Flows

### Order Creation
Customer UI -> OrderService -> Create DB records -> StatsService (update counts) -> SSEService (broadcast to admin)

### Table Session Complete
Admin UI -> TableService -> OrderService (archive to history) -> Reset table -> SSEService (broadcast)

### Secret Combo Detection
Customer cart change -> ComboService.check_cart() -> Match cart items against active combos -> Reveal bonus items

### Real-time Updates (SSE)
SSEService manages in-memory asyncio queues per subscriber. Order/music events broadcast to admin dashboard. Table-specific events broadcast to customer tablets.

---

## Service Dependencies

```
AuthService ---------> JWTManager, RateLimiter
MenuService ---------> UploadService
OrderService --------> StatsService, SSEService
TableService --------> OrderService
MusicService --------> SSEService
UploadService -------> S3Client
ComboService --------> (standalone)
SSEService ----------> (standalone)
StatsService --------> (standalone)
```

---

## Database Models Summary

| Model | Key Fields |
|---|---|
| Store | id, name, username, password_hash |
| TableInfo | id, store_id, table_number, password_hash |
| TableSession | id, table_id, started_at, completed_at, is_active |
| Category | id, store_id, name, display_order |
| MenuItem | id, category_id, name, price, description, image_url, display_order |
| Order | id, table_id, session_id, order_number, status, total_amount, created_at |
| OrderItem | id, order_id, menu_item_id, menu_name, quantity, unit_price |
| OrderHistory | id, table_id, session_id, order_number, total_amount, created_at, completed_at |
| OrderHistoryItem | id, order_history_id, menu_name, quantity, unit_price |
| SecretCombo | id, store_id, name, bonus_menu_item_id, bonus_price, is_active |
| SecretComboItem | id, combo_id, menu_item_id |
| MusicRequest | id, table_id, song_title, artist_name, status, created_at |

---

## Detailed Artifacts
- [components.md](components.md) - Full component definitions
- [component-methods.md](component-methods.md) - Method signatures
- [services.md](services.md) - Service layer design
- [component-dependency.md](component-dependency.md) - Dependency mapping
