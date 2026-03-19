# Table Order Service - Requirements Document

## Intent Analysis

- **User Request**: 디지털 테이블오더 서비스 구축 (고객 주문 + 매장 관리)
- **Request Type**: New Project (Greenfield)
- **Scope**: System-wide (Frontend + Backend + Database)
- **Complexity**: Complex (실시간 기능, 세션 관리, 다중 인터페이스)
- **Requirements Depth**: Standard

---

## 1. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React (TypeScript) |
| Backend | Python FastAPI |
| Database | MySQL |
| Real-time | Server-Sent Events (SSE) |
| Image Storage | Cloud Storage (S3) |
| Deployment | Docker containers + Cloud |
| Authentication | JWT tokens + bcrypt |

---

## 2. Functional Requirements

### 2.1 Customer Features (고객용)

#### FR-C01: Table Tablet Auto Login & Session Management
- Initial setup by admin: store ID, table number, table password
- Login credentials stored locally on tablet
- Auto-login using stored credentials after first successful login
- 16-hour session duration

#### FR-C02: Menu Browsing
- Menu screen as default/home screen
- Category-based menu classification and display
- Menu details: name, price, description, image
- Quick navigation between categories
- Card-style layout with touch-friendly buttons (min 44x44px)

#### FR-C03: Cart Management
- Add/remove menu items
- Quantity adjustment (increase/decrease)
- Real-time total price calculation
- Clear cart functionality
- Client-side persistence (survives page refresh)
- Server submission only on order confirmation

#### FR-C04: Order Creation
- Final order review before confirmation
- Order confirmation button
- Success flow: display order number, auto-clear cart, redirect to menu (5-second display)
- Failure flow: error message display, cart preserved
- Order data: store ID, table ID, menu items (name, quantity, unit price), total amount, session ID

#### FR-C06: Secret Menu Combination (비밀 메뉴 조합)
- Admin configures "secret combos": specific menu item combinations that unlock a hidden bonus menu
- When a customer's cart matches a secret combo, a surprise animation plays and the bonus item is revealed
- Example: "Burger + Cola + Fries" -> unlocks "Secret Sauce Burger" at a special price
- Bonus item can be added to cart with one tap
- Admin manages secret combos: combo items, bonus menu item, special price

#### FR-C07: In-store Music Request (매장 음악 신청)
- "Request a Song" button on the customer order screen
- Customer enters song title and/or artist name
- Request is sent to admin dashboard with table number
- One request at a time per table (prevent spam)

#### FR-C08: Daily Sales Count Display (일일 판매 수량 표시)
- Each menu item shows "Today: XX orders" on the customer screen
- Count updates in real-time as orders are confirmed
- Creates social proof effect to aid customer decision-making

#### FR-C05: Order History
- Chronological order display (current table session only)
- Order details: order number, time, items & quantities, amount, status (pending/preparing/completed)
- Exclude completed table sessions
- Pagination or infinite scroll

### 2.2 Admin Features (관리자용)

#### FR-A01: Store Authentication
- Store ID + username + password login
- 16-hour session with JWT tokens
- Session persists through browser refresh
- Auto-logout after 16 hours
- Password hashing with bcrypt
- Login attempt rate limiting

#### FR-A02: Real-time Order Monitoring
- SSE-based real-time order updates (within 2 seconds)
- Grid/dashboard layout with per-table cards
- Each table card shows: total order amount, latest N orders preview
- Order details: table number, order number, time, menu items (abbreviated), total
- Click card to view full order details
- Order status management (pending/preparing/completed)
- Visual emphasis for new orders (color change, animation)
- Table filtering

#### FR-A03: Table Management
- **Table tablet initial setup**: table number, table password, 16-hour session creation
- **Order deletion**: delete button, confirmation popup, immediate deletion, total recalculation, success/failure feedback
- **Table session management**: session starts at first order, session ends at "usage complete"
  - On session end: move orders to history, reset table orders and total to 0
  - New customers start with clean slate
- **Past order history**: past history button, per-table history (reverse chronological), order details with completion time, date filtering, close button to return to dashboard
- Data stored in OrderHistory table, grouped by session ID

#### FR-A05: Music Request Management (음악 신청 관리)
- Music request queue displayed on admin dashboard
- Each request shows: table number, song title, artist name, request time
- Admin can approve or dismiss requests
- Dismissed requests are removed from the queue

#### FR-A06: Secret Combo Management (비밀 조합 관리)
- CRUD operations for secret combos
- Combo configuration: required menu items, bonus menu item, special price
- Enable/disable individual combos

#### FR-A04: Menu Management
- CRUD operations for menu items
- Menu fields: name, price, description, category, image URL
- Category-based menu listing
- Menu display order adjustment
- Field validation (required fields, price range)
- Image upload to S3 cloud storage

---

## 3. Non-Functional Requirements

### NFR-01: Scale & Performance
- Target: ~10 concurrent users (very small scale, single store)
- SSE order notification within 2 seconds

### NFR-02: Architecture
- Single React application with route-based separation (/customer/*, /admin/*)
- Python FastAPI backend (single service)
- MySQL database
- Docker containerized deployment

### NFR-03: Data Management
- Client-side cart persistence (localStorage)
- Server-side order and session management
- OrderHistory table for archived sessions

### NFR-04: Security (Basic - no security extensions enforced)
- JWT-based authentication for admin
- bcrypt password hashing
- Login attempt rate limiting
- No OAuth, 2FA, or advanced security features

### NFR-05: Deployment
- Docker containers for all services (frontend, backend, database)
- Cloud deployment ready
- Initial admin account via seed data (environment variables)

---

## 4. Exclusions (Out of Scope)

Per constraints.md, the following are explicitly excluded:
- Payment processing (PG integration, receipts, refunds, points/coupons)
- Advanced authentication (OAuth, SNS login, 2FA)
- Image resizing/optimization, CMS, advertising
- Push/SMS/email/sound notifications
- Kitchen order display and inventory management
- Analytics dashboards, sales reports, inventory management
- Staff management, reservation system, customer reviews, multi-language
- Delivery platform integration, POS integration, social media, maps, translation APIs

---

## 5. MVP Scope Summary

### Customer Side
- Table tablet auto-login and session management
- Menu browsing with categories and images
- Cart management with local persistence
- Order creation with success/failure flows
- Order history (current session only)
- Secret menu combination (hidden bonus menu unlock)
- In-store music request
- Daily sales count per menu item

### Admin Side
- Store authentication (16-hour JWT session)
- Real-time order monitoring (SSE, grid layout)
- Table management (setup, order deletion, session complete, past history)
- Menu management (CRUD, image upload to S3)
- Music request management (queue, approve/dismiss)
- Secret combo management (CRUD, enable/disable)

### Technical
- React (TypeScript) + FastAPI (Python) + MySQL
- Docker + Cloud deployment
- Single app with route-based separation
- Seed data for initial admin account
