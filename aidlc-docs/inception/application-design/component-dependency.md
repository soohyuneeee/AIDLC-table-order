# Component Dependencies

## Dependency Matrix

### Backend: Router -> Service Dependencies

| Router | Dependencies |
|---|---|
| auth_router | AuthService |
| menu_router | MenuService, UploadService |
| order_router | OrderService |
| table_router | TableService |
| combo_router | ComboService |
| music_router | MusicService |
| sse_router | SSEService |
| upload_router | UploadService |
| stats_router | StatsService |

### Backend: Service -> Service Dependencies

| Service | Depends On |
|---|---|
| AuthService | JWTManager, RateLimiter |
| MenuService | UploadService |
| OrderService | StatsService, SSEService |
| TableService | OrderService |
| ComboService | (none) |
| MusicService | SSEService |
| SSEService | (none - standalone) |
| UploadService | S3Client |
| StatsService | (none) |

### Backend: Service -> Data Model Dependencies

| Service | Models |
|---|---|
| AuthService | Store, TableInfo, TableSession |
| MenuService | MenuItem, Category |
| OrderService | Order, OrderItem, OrderHistory, OrderHistoryItem |
| TableService | TableInfo, TableSession |
| ComboService | SecretCombo, SecretComboItem, MenuItem |
| MusicService | MusicRequest |
| StatsService | Order, OrderItem |

### Frontend -> Backend API Dependencies

| Frontend Component | API Endpoints |
|---|---|
| LoginSetup | POST /api/auth/table/login |
| MenuPage, MenuCard, CategoryNav | GET /api/menus, GET /api/menus/categories, GET /api/stats/daily-sales |
| CartDrawer, CartItem | POST /api/combos/check (client-side cart) |
| OrderConfirmation | POST /api/orders |
| OrderHistory | GET /api/orders/table/{id} |
| SecretComboReveal | POST /api/combos/check |
| MusicRequestForm | POST /api/music |
| AdminLogin | POST /api/auth/admin/login |
| Dashboard, TableCard | GET /api/tables, GET /api/sse/orders |
| OrderDetail, OrderStatusControl | PUT /api/orders/{id}/status |
| TableManagement | POST /api/tables, POST /api/tables/{id}/complete, DELETE /api/orders/{id} |
| PastOrderHistory | GET /api/orders/history/{table_id} |
| MenuManagement, MenuForm | GET/POST/PUT/DELETE /api/menus, POST /api/upload/image |
| SecretComboManagement | GET/POST/PUT/DELETE /api/combos |
| MusicRequestQueue | GET /api/music, PUT /api/music/{id}/approve, DELETE /api/music/{id} |

## External Dependencies

| Component | External Service | Purpose |
|---|---|---|
| UploadService | AWS S3 | Menu image storage |
| Database | MySQL | Persistent data storage |
| JWTManager | PyJWT library | Token generation/validation |
| RateLimiter | In-memory (dict) | Login attempt tracking |
| SSEService | In-memory (asyncio queues) | Real-time event distribution |

## Data Flow Diagram

```
+-------------------+          +-------------------+
|   Customer UI     |   HTTP   |                   |
|   (/customer/*)   |--------->|   FastAPI App      |
|                   |<---SSE---|                   |
+-------------------+          |   +-------------+ |     +--------+
                               |   | Routers     | |     |        |
+-------------------+          |   +------+------+ |     | MySQL  |
|   Admin UI        |   HTTP   |          |        |<--->|   DB   |
|   (/admin/*)      |--------->|   +------v------+ |     |        |
|                   |<---SSE---|   | Services    | |     +--------+
+-------------------+          |   +------+------+ |
                               |          |        |     +--------+
                               |   +------v------+ |     |        |
                               |   | Models/Repo | |---->| AWS S3 |
                               |   +-------------+ |     |        |
                               +-------------------+     +--------+
```
