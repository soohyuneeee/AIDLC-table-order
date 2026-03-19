# Code Generation Plan - Unit 1: Core MVP

## Unit Context
- **Unit**: Unit 1 - Core MVP (Must priority)
- **Stories**: 15 (US-C01~C07, US-A01~A07, US-A09)
- **Architecture**: Monolith (FastAPI + React + MySQL)
- **Workspace Root**: /home/ec2-user/environment/aidlc-table-order

## Code Location
- **Backend**: /backend/
- **Frontend**: /frontend/
- **Docker**: / (root)
- **Documentation**: /aidlc-docs/construction/unit1-core-mvp/code/

---

## Step 1: Backend Project Setup
- [x] Create backend directory structure
- [x] Create requirements.txt with dependencies
- [x] Create backend/app/main.py (FastAPI app entry)
- [x] Create backend/app/config.py (settings from env vars)
- [x] Create backend/app/database.py (SQLAlchemy async setup)
- [x] Create backend/Dockerfile
- **Stories**: Foundation for all stories

## Step 2: Database Models
- [x] Create backend/app/models/__init__.py
- [x] Create backend/app/models/store.py (Store)
- [x] Create backend/app/models/table.py (TableInfo, TableSession)
- [x] Create backend/app/models/category.py (Category)
- [x] Create backend/app/models/menu_item.py (MenuItem)
- [x] Create backend/app/models/order.py (Order, OrderItem)
- [x] Create backend/app/models/order_history.py (OrderHistory, OrderHistoryItem)
- **Stories**: US-C01~C07, US-A01~A07, US-A09

## Step 3: Pydantic Schemas
- [x] Create backend/app/schemas/__init__.py
- [x] Create backend/app/schemas/auth.py (login requests/responses, token)
- [x] Create backend/app/schemas/menu.py (menu item CRUD schemas)
- [x] Create backend/app/schemas/order.py (order create/response/status)
- [x] Create backend/app/schemas/table.py (table create/response/summary)
- [x] Create backend/app/schemas/common.py (SuccessResponse, error schemas)
- **Stories**: All

## Step 4: Utility Modules
- [x] Create backend/app/utils/__init__.py
- [x] Create backend/app/utils/jwt_manager.py (JWT create/verify)
- [x] Create backend/app/utils/rate_limiter.py (in-memory rate limiting)
- [x] Create backend/app/utils/s3_client.py (S3 upload)
- [x] Create backend/app/utils/auth_deps.py (FastAPI dependency for JWT auth)
- **Stories**: US-C01, US-A01 (auth), US-A09 (upload)

## Step 5: Service Layer
- [x] Create backend/app/services/__init__.py
- [x] Create backend/app/services/auth_service.py (AuthService)
- [x] Create backend/app/services/menu_service.py (MenuService)
- [x] Create backend/app/services/order_service.py (OrderService)
- [x] Create backend/app/services/table_service.py (TableService)
- [x] Create backend/app/services/sse_service.py (SSEService)
- [x] Create backend/app/services/upload_service.py (UploadService)
- **Stories**: US-C01~C07, US-A01~A07, US-A09

## Step 6: API Routers
- [x] Create backend/app/routers/__init__.py
- [x] Create backend/app/routers/auth.py (admin + table login)
- [x] Create backend/app/routers/menus.py (menu CRUD + categories)
- [x] Create backend/app/routers/orders.py (order create/list/status/delete/history)
- [x] Create backend/app/routers/tables.py (table setup/list/complete/summary)
- [x] Create backend/app/routers/sse.py (SSE streams)
- [x] Create backend/app/routers/upload.py (image upload)
- [x] Register all routers in main.py
- **Stories**: All

## Step 7: Seed Data Script
- [x] Create backend/seed.py (create initial store + admin from env vars)
- **Stories**: US-A01 (admin needs initial account)

## Step 8: Backend Unit Tests
- [x] Create backend/tests/__init__.py
- [x] Create backend/tests/conftest.py (test DB setup, fixtures)
- [x] Create backend/tests/test_auth_service.py
- [x] Create backend/tests/test_order_service.py
- [x] Create backend/tests/test_menu_service.py
- [x] Create backend/tests/test_table_service.py
- **Stories**: All (test coverage for core business logic)

## Step 9: Frontend Project Setup
- [x] Initialize React TypeScript project (frontend/)
- [x] Create frontend/package.json with dependencies
- [x] Create frontend/src/App.tsx (router setup)
- [x] Create frontend/src/types/index.ts (TypeScript interfaces)
- [x] Create frontend/src/services/api.ts (API client with axios)
- [x] Create frontend/Dockerfile
- **Stories**: Foundation for all frontend stories

## Step 10: Frontend Shared Components & Contexts
- [x] Create frontend/src/contexts/AuthContext.tsx
- [x] Create frontend/src/contexts/SSEContext.tsx
- [x] Create frontend/src/contexts/CartContext.tsx
- [x] Create frontend/src/components/shared/LoadingSpinner.tsx
- [x] Create frontend/src/components/shared/ErrorMessage.tsx
- [x] Create frontend/src/components/shared/ConfirmDialog.tsx
- **Stories**: US-C01, US-A01 (auth), US-C04~C05 (cart)

## Step 11: Customer Pages - Menu & Cart
- [x] Create frontend/src/components/customer/LoginSetup.tsx
- [x] Create frontend/src/components/customer/MenuPage.tsx
- [x] Create frontend/src/components/customer/MenuCard.tsx
- [x] Create frontend/src/components/customer/CategoryNav.tsx
- [x] Create frontend/src/components/customer/CartDrawer.tsx
- [x] Create frontend/src/components/customer/CartItem.tsx
- [x] Create frontend/src/components/customer/OrderConfirmation.tsx
- [x] Create frontend/src/components/customer/OrderSuccess.tsx
- **Stories**: US-C01, US-C02, US-C03, US-C04, US-C05, US-C06

## Step 12: Customer Pages - Order History
- [x] Create frontend/src/components/customer/OrderHistory.tsx
- **Stories**: US-C07

## Step 13: Admin Pages - Auth & Dashboard
- [x] Create frontend/src/components/admin/AdminLogin.tsx
- [x] Create frontend/src/components/admin/Dashboard.tsx
- [x] Create frontend/src/components/admin/TableCard.tsx
- [x] Create frontend/src/components/admin/OrderDetail.tsx
- [x] Create frontend/src/components/admin/OrderStatusControl.tsx
- **Stories**: US-A01, US-A02, US-A03, US-A04

## Step 14: Admin Pages - Table & Menu Management
- [x] Create frontend/src/components/admin/TableManagement.tsx
- [x] Create frontend/src/components/admin/PastOrderHistory.tsx
- [x] Create frontend/src/components/admin/MenuManagement.tsx
- [x] Create frontend/src/components/admin/MenuForm.tsx
- **Stories**: US-A05, US-A06, US-A07, US-A09

## Step 15: Frontend Styles
- [x] Create frontend/src/styles/global.css (base styles, touch-friendly)
- [x] Create frontend/src/styles/customer.css
- [x] Create frontend/src/styles/admin.css
- **Stories**: All (UI/UX requirements)

## Step 16: Docker & Deployment
- [x] Create docker-compose.yml (backend + frontend + mysql)
- [x] Create .env.example (all environment variables)
- [x] Create nginx.conf (frontend serving + API proxy)
- **Stories**: All (deployment infrastructure)

## Step 17: Documentation
- [ ] Create aidlc-docs/construction/unit1-core-mvp/code/code-summary.md
- [ ] Create README.md (project setup & run instructions)
- **Stories**: All (documentation)

---

## Story Traceability

| Story | Implemented In Steps |
|---|---|
| US-C01 (Table Login) | 2, 3, 4, 5, 6, 10, 11 |
| US-C02 (Menu Browse) | 2, 3, 5, 6, 11 |
| US-C03 (Menu Detail) | 11 |
| US-C04 (Add to Cart) | 10, 11 |
| US-C05 (Manage Cart) | 10, 11 |
| US-C06 (Place Order) | 2, 3, 5, 6, 11 |
| US-C07 (Order History) | 2, 3, 5, 6, 12 |
| US-A01 (Admin Login) | 2, 3, 4, 5, 6, 7, 13 |
| US-A02 (Monitor Orders) | 5, 6, 13 |
| US-A03 (Order Details) | 13 |
| US-A04 (Order Status) | 3, 5, 6, 13 |
| US-A05 (Setup Table) | 2, 3, 5, 6, 14 |
| US-A06 (Delete Order) | 5, 6, 14 |
| US-A07 (Complete Session) | 2, 3, 5, 6, 14 |
| US-A09 (Manage Menu) | 2, 3, 4, 5, 6, 14 |

## Summary
- **Total Steps**: 17
- **Backend**: Steps 1-8 (project, models, schemas, utils, services, routers, seed, tests)
- **Frontend**: Steps 9-15 (project, shared, customer pages, admin pages, styles)
- **Infrastructure**: Step 16 (Docker, env, nginx)
- **Documentation**: Step 17
