# User Stories

## Priority Legend (MoSCoW)
- **Must**: Essential for MVP launch
- **Should**: Important but system works without it
- **Could**: Nice to have, adds value
- **Won't**: Out of scope for this release

---

# Customer Stories (Persona: Kim)

## Epic 1: Table Authentication (FR-C01) - Must

### US-C01: Table Initial Setup
**As a** store admin setting up a tablet,
**I want to** enter the store ID, table number, and password on the tablet,
**So that** the tablet is configured for a specific table and can auto-login afterward.

**Priority**: Must

**Acceptance Criteria**:
1. Initial setup screen shows fields for store ID, table number, and table password
2. On successful login, credentials are stored in browser localStorage
3. After initial setup, tablet auto-logs in using stored credentials on page load
4. If stored credentials are invalid (e.g., password changed), setup screen is shown again
5. Login creates or retrieves an active table session with a session ID
6. Session lasts 16 hours before requiring re-authentication
7. Error messages are displayed for invalid credentials (wrong store ID, table number, or password)

---

## Epic 2: Menu Browsing (FR-C02) - Must

### US-C02: View Menu by Category
**As a** customer,
**I want to** see the menu organized by categories,
**So that** I can quickly find what I want to order.

**Priority**: Must

**Acceptance Criteria**:
1. Menu screen is the default/home screen after login
2. Category navigation bar is displayed at the top with all available categories
3. Tapping a category scrolls to or filters the menu to that category
4. Each menu item is displayed as a card with: image, name, price, and daily sales count
5. Cards are touch-friendly with minimum 44x44px tap targets
6. Menu items without images show a default placeholder image
7. Categories with no items are hidden from the navigation bar

### US-C03: View Menu Item Detail
**As a** customer,
**I want to** tap on a menu item to see its full details,
**So that** I can read the description before ordering.

**Priority**: Must

**Acceptance Criteria**:
1. Tapping a menu card opens a detail view/modal
2. Detail view shows: full-size image, name, price, description, daily sales count
3. "Add to Cart" button is prominently displayed in the detail view
4. Quantity selector (default 1) is available before adding to cart
5. Close/back button returns to the menu list
6. Detail view is scrollable if content overflows

---

## Epic 3: Cart Management (FR-C03) - Must

### US-C04: Add Item to Cart
**As a** customer,
**I want to** add menu items to my cart,
**So that** I can collect items before placing an order.

**Priority**: Must

**Acceptance Criteria**:
1. "Add to Cart" button on menu card and detail view adds the item
2. If item already exists in cart, quantity is incremented
3. Cart icon/badge shows current item count
4. Brief toast/notification confirms item was added
5. Cart data persists in localStorage (survives page refresh)
6. Adding an item triggers a secret combo check against active combos

### US-C05: Manage Cart Items
**As a** customer,
**I want to** adjust quantities and remove items from my cart,
**So that** I can fine-tune my order before submitting.

**Priority**: Must

**Acceptance Criteria**:
1. Cart drawer/panel shows all items with name, unit price, quantity, and subtotal
2. Plus/minus buttons adjust quantity (minimum 1)
3. Delete button removes item entirely from cart
4. Total price updates in real-time as quantities change
5. "Clear Cart" button removes all items with a confirmation prompt
6. Empty cart shows a message encouraging the customer to browse the menu
7. Quantity changes trigger a re-check for secret combo matches

---

## Epic 4: Order Creation (FR-C04) - Must

### US-C06: Place an Order
**As a** customer,
**I want to** confirm and submit my cart as an order,
**So that** the kitchen can start preparing my food.

**Priority**: Must

**Acceptance Criteria**:
1. "Place Order" button opens a confirmation modal showing all items, quantities, and total
2. Confirmation modal has "Confirm" and "Cancel" buttons
3. On confirm, order is submitted to server with: table ID, session ID, items (menu ID, name, quantity, unit price), total
4. On success: order number is displayed, cart is cleared, screen redirects to menu after 5 seconds
5. On failure: error message is shown, cart is preserved for retry
6. "Place Order" button is disabled while submission is in progress (prevents double-submit)
7. Order cannot be placed with an empty cart

---

## Epic 5: Order History (FR-C05) - Must

### US-C07: View Current Session Orders
**As a** customer,
**I want to** see all orders placed during my current visit,
**So that** I can track what I've ordered and check order status.

**Priority**: Must

**Acceptance Criteria**:
1. Order history tab/button is accessible from the main navigation
2. Only orders from the current table session are displayed
3. Orders are sorted by time (newest first)
4. Each order shows: order number, order time, list of items with quantities, total amount, status
5. Order status is displayed with visual indicators: "Pending" (yellow), "Preparing" (blue), "Completed" (green)
6. Order status updates in real-time via SSE (no manual refresh needed)
7. If no orders exist, a friendly message is shown

---

## Epic 6: Secret Menu Combination (FR-C06) - Could

### US-C08: Discover Secret Menu Combo
**As a** customer,
**I want to** be surprised when my cart matches a secret combo,
**So that** I can enjoy a fun discovery experience and try a special item.

**Priority**: Could

**Acceptance Criteria**:
1. When cart items match ALL required items of an active secret combo, a reveal is triggered
2. A surprise animation plays (e.g., sparkle effect, confetti, or shake)
3. The bonus menu item is displayed with its name, image, description, and special price
4. "Add to Cart" button allows adding the bonus item with one tap
5. "No Thanks" button dismisses the reveal
6. Combo check happens automatically whenever cart items change (add/remove/quantity change)
7. Each combo is revealed only once per cart session (not re-triggered after dismissal)
8. If multiple combos match simultaneously, they are revealed one at a time

---

## Epic 7: Music Request (FR-C07) - Could

### US-C09: Request a Song
**As a** customer,
**I want to** request a song to be played in the restaurant,
**So that** I can enjoy a personalized dining experience.

**Priority**: Could

**Acceptance Criteria**:
1. "Request a Song" button is accessible from the main screen
2. Form has fields for song title (required) and artist name (optional)
3. On submit, request is sent with table number to the admin dashboard
4. Success message confirms the request was sent
5. Only one pending request per table at a time (button disabled if pending request exists)
6. If a pending request already exists, a message shows "Your request is in the queue"
7. Form validates that song title is not empty before submission

---

## Epic 8: Daily Sales Count (FR-C08) - Should

### US-C10: See How Popular Menu Items Are
**As a** customer,
**I want to** see how many times each menu item was ordered today,
**So that** I can make a more informed decision about what to order.

**Priority**: Should

**Acceptance Criteria**:
1. Each menu card shows "Today XX orders" (or similar label) beneath the price
2. Count is fetched when the menu page loads
3. Count reflects confirmed orders only (not cancelled/deleted)
4. Items with 0 orders today show "Today's first order!" or similar encouraging text
5. Count is updated when a new order is placed (via API re-fetch or SSE)
6. Count resets to 0 at the start of each day (midnight)

---

# Admin Stories (Persona: Park)

## Epic 9: Store Authentication (FR-A01) - Must

### US-A01: Admin Login
**As a** store admin,
**I want to** log in with my store ID, username, and password,
**So that** I can access the management dashboard.

**Priority**: Must

**Acceptance Criteria**:
1. Login page has fields for store ID, username, and password
2. On success, JWT token is stored and user is redirected to dashboard
3. Session persists through browser refresh (token in localStorage)
4. Session expires after 16 hours with automatic redirect to login
5. Invalid credentials show specific error messages
6. Login attempts are rate-limited (e.g., 5 attempts per minute)
7. After exceeding rate limit, a cooldown message with remaining time is shown

---

## Epic 10: Real-time Order Monitoring (FR-A02) - Must

### US-A02: Monitor Orders on Dashboard
**As a** store admin,
**I want to** see all table orders in a real-time grid dashboard,
**So that** I can monitor incoming orders and manage them efficiently.

**Priority**: Must

**Acceptance Criteria**:
1. Dashboard shows a grid of table cards
2. Each table card displays: table number, total order amount, latest 3 orders preview
3. New orders appear within 2 seconds via SSE (no manual refresh)
4. New orders are visually highlighted (color change or animation) for 10 seconds
5. Table cards with no active session are shown as "Empty" with distinct styling
6. Table filtering is available to show specific tables
7. Dashboard auto-reconnects SSE if connection drops

### US-A03: View Order Details
**As a** store admin,
**I want to** click a table card to see full order details,
**So that** I can review the complete order list for that table.

**Priority**: Must

**Acceptance Criteria**:
1. Clicking a table card opens a detail panel/modal
2. All orders for the current session are listed (newest first)
3. Each order shows: order number, time, full item list with quantities, total amount, status
4. Order status can be changed from this view
5. Close button returns to the dashboard grid

### US-A04: Change Order Status
**As a** store admin,
**I want to** update an order's status (pending -> preparing -> completed),
**So that** customers can track their order progress.

**Priority**: Must

**Acceptance Criteria**:
1. Status buttons are displayed for each order: "Pending", "Preparing", "Completed"
2. Current status is visually highlighted
3. Status can only move forward: Pending -> Preparing -> Completed (no backward)
4. Status change is reflected in real-time on the customer's order history via SSE
5. Status change updates the table card on the dashboard
6. Confirmation is not required for status changes (quick one-tap operation)

---

## Epic 11: Table Management (FR-A03) - Must

### US-A05: Setup a New Table
**As a** store admin,
**I want to** register a new table with a number and password,
**So that** a tablet can be configured for that table.

**Priority**: Must

**Acceptance Criteria**:
1. "Add Table" button opens a form with table number and password fields
2. Table number must be unique within the store
3. Password is required (minimum length validation)
4. On success, table appears in the dashboard grid
5. Error message if table number already exists
6. Created table starts with no active session (status: "Empty")

### US-A06: Delete an Order
**As a** store admin,
**I want to** delete a specific order from a table,
**So that** I can correct mistakes or handle cancellations.

**Priority**: Must

**Acceptance Criteria**:
1. Delete button is available on each order in the table detail view
2. Clicking delete shows a confirmation popup: "Are you sure you want to delete this order?"
3. On confirm, order is immediately deleted from the database
4. Table's total order amount is recalculated after deletion
5. Deletion is broadcast via SSE (dashboard and customer view update)
6. Success/failure feedback is shown to admin
7. Deleted order no longer appears in customer's order history

### US-A07: Complete Table Session
**As a** store admin,
**I want to** mark a table's session as complete when customers leave,
**So that** the table is reset for the next customer.

**Priority**: Must

**Acceptance Criteria**:
1. "Complete Session" button is available on the table detail view
2. Clicking shows a confirmation popup: "End this table's session? All orders will be archived."
3. On confirm, all current orders are moved to the OrderHistory table
4. Table's current order list and total amount are reset to 0
5. Table session is marked as completed with a timestamp
6. Next customer placing an order starts a new session automatically
7. Success/failure feedback is shown to admin
8. Customer tablet shows empty order history after session reset

### US-A08: View Past Order History
**As a** store admin,
**I want to** view past order history for a table,
**So that** I can review previous sessions and transactions.

**Priority**: Should

**Acceptance Criteria**:
1. "Past History" button is available on each table card
2. Opens a panel/modal showing archived orders (newest session first)
3. Each entry shows: session date/time, order number, item list, total, completion time
4. Date filter allows narrowing results to a specific date range
5. "Close" button returns to the dashboard
6. Past history data persists even after session completion

---

## Epic 12: Menu Management (FR-A04) - Must

### US-A09: Manage Menu Items
**As a** store admin,
**I want to** create, edit, and delete menu items,
**So that** I can keep the menu up to date.

**Priority**: Must

**Acceptance Criteria**:
1. Menu management page shows all items organized by category
2. "Add Menu Item" button opens a form with: name, price, description, category, image upload
3. Image upload sends file to S3 and stores the returned URL
4. Required fields (name, price, category) are validated before submission
5. Price must be a positive number
6. Edit button opens the same form pre-filled with existing data
7. Delete button shows a confirmation popup before removing
8. Changes are immediately reflected on the customer menu

### US-A10: Manage Menu Display Order
**As a** store admin,
**I want to** reorder menu items within a category,
**So that** I can control how items appear to customers.

**Priority**: Should

**Acceptance Criteria**:
1. Drag-and-drop or up/down buttons to reorder items within a category
2. New order is saved to the server on change
3. Customer menu reflects the updated order immediately
4. Display order is per-category (items sorted within their category)
5. Success feedback confirms the order was saved

---

## Epic 13: Music Request Management (FR-A05) - Could

### US-A11: Manage Music Requests
**As a** store admin,
**I want to** see and manage music requests from customers,
**So that** I can play requested songs and enhance the dining experience.

**Priority**: Could

**Acceptance Criteria**:
1. Music request section is visible on the dashboard (queue panel or tab)
2. Each request shows: table number, song title, artist name, request time
3. New requests appear in real-time via SSE
4. "Approve" button marks the request as approved (could trigger visual feedback on customer side)
5. "Dismiss" button removes the request from the queue
6. Requests are sorted by time (oldest first - FIFO)
7. Queue is empty when no pending requests exist

---

## Epic 14: Secret Combo Management (FR-A06) - Could

### US-A12: Manage Secret Combos
**As a** store admin,
**I want to** create and manage secret menu combinations,
**So that** customers can discover fun hidden items and I can promote specific menu combos.

**Priority**: Could

**Acceptance Criteria**:
1. Secret combo management page lists all configured combos
2. "Add Combo" opens a form to: name the combo, select required menu items (multi-select), select bonus menu item, set special price
3. Each combo shows: name, required items list, bonus item, price, active/inactive status
4. Toggle switch enables/disables individual combos without deleting
5. Edit button allows modifying combo configuration
6. Delete button removes the combo with confirmation
7. Only active combos are checked against customer carts
8. At least 2 required items must be selected for a combo

---

# Story Summary

## Story Count by Priority

| Priority | Count | Stories |
|---|---|---|
| **Must** | 11 | US-C01~C07, US-A01~A07 |
| **Should** | 3 | US-C10, US-A08, US-A10 |
| **Could** | 4 | US-C08, US-C09, US-A11, US-A12 |
| **Won't** | 0 | - |
| **Total** | 18 | |

## Persona-Story Mapping

| Persona | Stories |
|---|---|
| Customer (Kim) | US-C01~C10 (10 stories) |
| Admin (Park) | US-A01~A12 (12 stories) |

## Requirements Coverage

| Requirement | Stories |
|---|---|
| FR-C01 (Table Auth) | US-C01 |
| FR-C02 (Menu Browsing) | US-C02, US-C03 |
| FR-C03 (Cart) | US-C04, US-C05 |
| FR-C04 (Order Creation) | US-C06 |
| FR-C05 (Order History) | US-C07 |
| FR-C06 (Secret Combo) | US-C08 |
| FR-C07 (Music Request) | US-C09 |
| FR-C08 (Daily Sales) | US-C10 |
| FR-A01 (Admin Auth) | US-A01 |
| FR-A02 (Order Monitoring) | US-A02, US-A03, US-A04 |
| FR-A03 (Table Mgmt) | US-A05, US-A06, US-A07, US-A08 |
| FR-A04 (Menu Mgmt) | US-A09, US-A10 |
| FR-A05 (Music Mgmt) | US-A11 |
| FR-A06 (Combo Mgmt) | US-A12 |
