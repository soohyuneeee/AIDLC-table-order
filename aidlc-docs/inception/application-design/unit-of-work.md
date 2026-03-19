# Units of Work

## Decomposition Strategy
Priority-based (MoSCoW): Must-first, then Should, then Could.
All units share a single monolith codebase (FastAPI + React + MySQL).

---

## Unit 1: Core MVP (Must) - 11 stories

### Purpose
핵심 주문 프로세스 전체 구현. 이 유닛만으로 기본적인 테이블오더 서비스가 동작.

### Scope
- **Backend**: Project setup, DB models, all Must API endpoints, SSE, JWT auth, S3 upload
- **Frontend**: Project setup, routing, all Must pages/components
- **Infrastructure**: Docker Compose (FastAPI + React + MySQL), seed data

### Stories
| Story | Title | Epic |
|---|---|---|
| US-C01 | Table Initial Setup | Table Auth |
| US-C02 | View Menu by Category | Menu Browsing |
| US-C03 | View Menu Item Detail | Menu Browsing |
| US-C04 | Add Item to Cart | Cart |
| US-C05 | Manage Cart Items | Cart |
| US-C06 | Place an Order | Order Creation |
| US-C07 | View Current Session Orders | Order History |
| US-A01 | Admin Login | Store Auth |
| US-A02 | Monitor Orders on Dashboard | Order Monitoring |
| US-A03 | View Order Details | Order Monitoring |
| US-A04 | Change Order Status | Order Monitoring |
| US-A05 | Setup a New Table | Table Mgmt |
| US-A06 | Delete an Order | Table Mgmt |
| US-A07 | Complete Table Session | Table Mgmt |
| US-A09 | Manage Menu Items | Menu Mgmt |

### Backend Components
- All DB models (Store, TableInfo, TableSession, Category, MenuItem, Order, OrderItem, OrderHistory, OrderHistoryItem)
- Routers: auth, menu, order, table, sse, upload
- Services: AuthService, MenuService, OrderService, TableService, SSEService, UploadService
- Cross-cutting: Database setup, JWT, bcrypt, CORS, S3 client

### Frontend Components
- Customer: LoginSetup, MenuPage, MenuCard, CategoryNav, CartDrawer, CartItem, OrderConfirmation, OrderSuccess, OrderHistory
- Admin: AdminLogin, Dashboard, TableCard, OrderDetail, OrderStatusControl, TableManagement, MenuManagement, MenuForm
- Shared: AppRouter, AuthProvider, SSEProvider, LoadingSpinner, ErrorMessage, ConfirmDialog

---

## Unit 2: Enhancements (Should) - 3 stories

### Purpose
사용자 경험 개선 기능 추가. Unit 1 위에 빌드.

### Scope
- Daily sales count API + frontend display
- Past order history API + admin UI
- Menu display order management

### Stories
| Story | Title | Epic |
|---|---|---|
| US-C10 | See How Popular Menu Items Are | Daily Sales |
| US-A08 | View Past Order History | Table Mgmt |
| US-A10 | Manage Menu Display Order | Menu Mgmt |

### Backend Components
- Router: stats_router
- Service: StatsService
- Additional endpoints on order_router (history) and menu_router (display order)

### Frontend Components
- Customer: Daily sales count badge on MenuCard
- Admin: PastOrderHistory component, drag-and-drop menu ordering

---

## Unit 3: Fun Features (Could) - 4 stories

### Purpose
매출 상승 및 재미 요소. 비밀 메뉴 조합, 음악 신청 기능.

### Scope
- Secret combo system (DB models, matching logic, admin CRUD, customer reveal animation)
- Music request system (DB model, request queue, admin management)

### Stories
| Story | Title | Epic |
|---|---|---|
| US-C08 | Discover Secret Menu Combo | Secret Combo |
| US-C09 | Request a Song | Music Request |
| US-A11 | Manage Music Requests | Music Mgmt |
| US-A12 | Manage Secret Combos | Combo Mgmt |

### Backend Components
- New models: SecretCombo, SecretComboItem, MusicRequest
- Routers: combo_router, music_router
- Services: ComboService, MusicService

### Frontend Components
- Customer: SecretComboReveal, MusicRequestForm
- Admin: SecretComboManagement, SecretComboForm, MusicRequestQueue

---

## Code Organization (Greenfield)

```
/                               # Workspace root
+-- backend/                    # FastAPI application
|   +-- app/
|   |   +-- main.py            # FastAPI app entry point
|   |   +-- config.py          # Settings / env vars
|   |   +-- database.py        # DB connection
|   |   +-- models/            # SQLAlchemy models
|   |   +-- schemas/           # Pydantic schemas
|   |   +-- routers/           # API route handlers
|   |   +-- services/          # Business logic
|   |   +-- utils/             # JWT, S3, rate limiter
|   +-- seed.py                # Seed data script
|   +-- requirements.txt
|   +-- Dockerfile
+-- frontend/                   # React application
|   +-- src/
|   |   +-- App.tsx
|   |   +-- routes/
|   |   +-- components/
|   |   |   +-- customer/
|   |   |   +-- admin/
|   |   |   +-- shared/
|   |   +-- hooks/
|   |   +-- contexts/
|   |   +-- services/          # API client functions
|   |   +-- types/
|   +-- package.json
|   +-- Dockerfile
+-- docker-compose.yml
+-- .env.example
```
