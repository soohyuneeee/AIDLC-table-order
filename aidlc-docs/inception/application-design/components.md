# Component Definitions

## 1. Frontend Components

### 1.1 Customer UI (React - /customer/*)

| Component | Purpose |
|---|---|
| **LoginSetup** | Initial table setup form (store ID, table number, password) |
| **MenuPage** | Default screen - category tabs + menu card grid |
| **MenuCard** | Individual menu item card (image, name, price, daily sales count) |
| **CategoryNav** | Horizontal category navigation bar |
| **CartDrawer** | Slide-out cart panel with item list, quantities, total |
| **CartItem** | Individual cart line item with quantity controls |
| **OrderConfirmation** | Order review modal before submission |
| **OrderSuccess** | Success screen with order number (5-second auto-redirect) |
| **OrderHistory** | Order history list for current session |
| **SecretComboReveal** | Surprise animation + bonus menu reveal overlay |
| **MusicRequestForm** | Song title + artist input form |

### 1.2 Admin UI (React - /admin/*)

| Component | Purpose |
|---|---|
| **AdminLogin** | Admin login form (store ID, username, password) |
| **Dashboard** | Main dashboard - table grid with order cards |
| **TableCard** | Per-table card (total amount, recent orders preview) |
| **OrderDetail** | Full order detail modal (click from TableCard) |
| **OrderStatusControl** | Status change buttons (pending/preparing/completed) |
| **TableManagement** | Table setup, session management, order deletion |
| **PastOrderHistory** | Past session order history with date filter |
| **MenuManagement** | Menu CRUD interface with image upload |
| **MenuForm** | Menu item create/edit form |
| **SecretComboManagement** | Secret combo CRUD interface |
| **SecretComboForm** | Combo create/edit form (select items + bonus) |
| **MusicRequestQueue** | Music request list with approve/dismiss buttons |

### 1.3 Shared Frontend Components

| Component | Purpose |
|---|---|
| **AppRouter** | Route-based separation (/customer/*, /admin/*) |
| **AuthProvider** | Authentication context (JWT storage, auto-login) |
| **SSEProvider** | SSE connection management for real-time updates |
| **LoadingSpinner** | Loading state indicator |
| **ErrorMessage** | Error display component |
| **ConfirmDialog** | Reusable confirmation popup |

---

## 2. Backend Components

### 2.1 API Routers (FastAPI)

| Router | Prefix | Purpose |
|---|---|---|
| **auth_router** | /api/auth | Admin login, table login, token refresh |
| **menu_router** | /api/menus | Menu CRUD, category listing |
| **order_router** | /api/orders | Order creation, status update, history |
| **table_router** | /api/tables | Table setup, session management |
| **combo_router** | /api/combos | Secret combo CRUD, combo check |
| **music_router** | /api/music | Music request create, queue, approve/dismiss |
| **sse_router** | /api/sse | SSE stream endpoints for real-time updates |
| **upload_router** | /api/upload | S3 image upload |
| **stats_router** | /api/stats | Daily sales count per menu item |

### 2.2 Service Layer

| Service | Purpose |
|---|---|
| **AuthService** | Authentication logic (JWT, bcrypt, rate limiting) |
| **MenuService** | Menu CRUD business logic, category management |
| **OrderService** | Order creation, status transitions, history |
| **TableService** | Table session lifecycle, setup, reset |
| **ComboService** | Secret combo CRUD, cart-combo matching logic |
| **MusicService** | Music request queue management |
| **SSEService** | SSE event broadcasting (orders, music) |
| **UploadService** | S3 image upload handling |
| **StatsService** | Daily sales count aggregation |

### 2.3 Data Models (SQLAlchemy)

| Model | Purpose |
|---|---|
| **Store** | Store information and admin credentials |
| **TableInfo** | Table configuration (number, password, session) |
| **TableSession** | Table session lifecycle tracking |
| **Category** | Menu categories |
| **MenuItem** | Menu items with details |
| **Order** | Active orders |
| **OrderItem** | Order line items |
| **OrderHistory** | Archived orders (completed sessions) |
| **OrderHistoryItem** | Archived order line items |
| **SecretCombo** | Secret combo configurations |
| **SecretComboItem** | Required items for a combo |
| **MusicRequest** | Music request queue entries |

### 2.4 Cross-cutting Components

| Component | Purpose |
|---|---|
| **Database** | MySQL connection pool (SQLAlchemy async) |
| **S3Client** | AWS S3 client for image uploads |
| **JWTManager** | JWT token creation/validation |
| **RateLimiter** | Login attempt rate limiting |
| **CORSMiddleware** | Cross-origin request handling |
