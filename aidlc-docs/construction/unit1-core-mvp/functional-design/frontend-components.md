# Frontend Components - Unit 1: Core MVP

## State Management Approach
- **Global state**: React Context (AuthContext, SSEContext)
- **Local state**: useState/useReducer per component
- **Cart state**: localStorage + React state (synced)
- **Server state**: fetch on mount + SSE for real-time updates

---

## Customer Components (/customer/*)

### LoginSetup
- **Route**: /customer/login
- **Props**: None
- **State**: storeId, tableNumber, password, error, isLoading
- **API**: POST /api/auth/table/login
- **Behavior**:
  - On mount: check localStorage for saved credentials -> auto-login if found
  - On success: save credentials to localStorage, redirect to /customer/menu
  - On failure: show error, clear saved credentials

### MenuPage
- **Route**: /customer/menu (default)
- **Props**: None
- **State**: categories[], menuItems[], selectedCategory, isLoading
- **API**: GET /api/menus/categories, GET /api/menus?category_id=X
- **Behavior**:
  - On mount: fetch categories + all menu items
  - Category tab click: filter displayed items
  - Floating cart button shows item count badge

### MenuCard
- **Props**: menuItem {id, name, price, description, image_url}
- **State**: None (stateless)
- **Behavior**:
  - Display: image, name, price
  - Tap: open detail modal OR add to cart directly
  - "Add" button: calls cart addItem function

### CategoryNav
- **Props**: categories[], selectedCategory, onSelect(categoryId)
- **State**: None (controlled component)
- **Behavior**: Horizontal scrollable tab bar, highlight selected

### CartDrawer
- **Props**: isOpen, onClose
- **State**: cartItems[] (from localStorage context)
- **API**: POST /api/orders (on place order)
- **Behavior**:
  - Slide-in from right
  - List all cart items with quantities and subtotals
  - Show total at bottom
  - "Place Order" button opens OrderConfirmation

### CartItem
- **Props**: item {menuItemId, name, price, quantity}, onQuantityChange, onRemove
- **State**: None (controlled)
- **Behavior**: +/- buttons, delete button, subtotal display

### OrderConfirmation (Modal)
- **Props**: cartItems[], totalAmount, onConfirm, onCancel
- **State**: isSubmitting
- **API**: POST /api/orders
- **Behavior**:
  - Show final review of all items
  - "Confirm" -> submit order -> show OrderSuccess
  - "Cancel" -> close modal
  - Disable button while submitting

### OrderSuccess
- **Props**: orderNumber
- **State**: countdown (5 seconds)
- **Behavior**:
  - Display order number prominently
  - Clear cart from localStorage
  - Auto-redirect to /customer/menu after 5 seconds
  - "Back to Menu" link for immediate navigation

### OrderHistory
- **Route**: /customer/orders
- **Props**: None
- **State**: orders[], isLoading
- **API**: GET /api/orders/table/{table_id}?session_id=X
- **SSE**: Subscribe to /api/sse/table/{table_id} for status updates
- **Behavior**:
  - Fetch orders on mount
  - SSE updates order status in real-time
  - Status badges: pending (yellow), preparing (blue), completed (green)

---

## Admin Components (/admin/*)

### AdminLogin
- **Route**: /admin/login
- **Props**: None
- **State**: storeId, username, password, error, isLoading
- **API**: POST /api/auth/admin/login
- **Behavior**:
  - On mount: check localStorage for JWT -> redirect to dashboard if valid
  - On success: save JWT, redirect to /admin/dashboard
  - On failure: show error message

### Dashboard
- **Route**: /admin/dashboard (default)
- **Props**: None
- **State**: tables[], selectedTable, isLoading
- **API**: GET /api/tables
- **SSE**: Subscribe to /api/sse/orders for real-time order events
- **Behavior**:
  - Grid layout of TableCard components
  - SSE events update table cards in real-time
  - New orders highlighted for 10 seconds
  - Click table card -> open OrderDetail

### TableCard
- **Props**: table {id, table_number, total_amount, recent_orders[], has_active_session}
- **State**: isHighlighted (for new order animation)
- **Behavior**:
  - Show: table number, total amount, latest 3 orders preview
  - Empty table: distinct "Empty" styling
  - New order: flash highlight animation
  - Click: open OrderDetail panel

### OrderDetail (Modal/Panel)
- **Props**: tableId, sessionId, onClose
- **State**: orders[], isLoading
- **API**: GET /api/orders/table/{table_id}?session_id=X
- **Behavior**:
  - Full order list for table session
  - Each order: number, time, items, total, status control
  - "Complete Session" and "Delete Order" buttons

### OrderStatusControl
- **Props**: order {id, status}, onStatusChange
- **State**: isUpdating
- **API**: PUT /api/orders/{order_id}/status
- **Behavior**:
  - Three buttons: Pending, Preparing, Completed
  - Current status highlighted
  - Click next status -> immediate update (no confirmation)
  - Disable backward transitions

### TableManagement
- **Route**: /admin/tables
- **Props**: None
- **State**: showAddForm, tables[]
- **API**: GET /api/tables, POST /api/tables, POST /api/tables/{id}/complete, DELETE /api/orders/{id}
- **Behavior**:
  - Table list with management actions
  - "Add Table" form
  - "Complete Session" with confirmation popup
  - "Delete Order" with confirmation popup

### PastOrderHistory (Modal)
- **Props**: tableId, onClose
- **State**: history[], dateFrom, dateTo
- **API**: GET /api/orders/history/{table_id}?date_from=X&date_to=Y
- **Behavior**:
  - Show archived orders by session
  - Date filter inputs
  - Close button returns to dashboard

### MenuManagement
- **Route**: /admin/menus
- **Props**: None
- **State**: categories[], menuItems[], selectedCategory, showForm
- **API**: All /api/menus endpoints, POST /api/upload/image
- **Behavior**:
  - Category tabs + menu item list
  - "Add Item" button opens MenuForm
  - Edit/Delete buttons per item

### MenuForm (Modal)
- **Props**: menuItem? (null for create, populated for edit), categories[], onSave, onCancel
- **State**: name, price, description, categoryId, imageFile, imagePreview, errors
- **API**: POST /api/menus (create), PUT /api/menus/{id} (update), POST /api/upload/image
- **Validation**:
  - name: required, max 100 chars
  - price: required, >= 0, numeric
  - category: required
  - image: optional, max 5MB, allowed types

---

## Shared Components

### AppRouter
- Route structure:
  - /customer/login -> LoginSetup
  - /customer/menu -> MenuPage (default customer)
  - /customer/orders -> OrderHistory
  - /admin/login -> AdminLogin
  - /admin/dashboard -> Dashboard (default admin)
  - /admin/tables -> TableManagement
  - /admin/menus -> MenuManagement
  - / -> redirect to /customer/menu

### AuthProvider (Context)
- **State**: token, user (decoded JWT), isAuthenticated
- **Methods**: login(token), logout(), getToken()
- **Behavior**: Persist token in localStorage, auto-logout on expiry

### SSEProvider (Context)
- **State**: eventSource, isConnected
- **Methods**: subscribe(channel), on(eventType, callback)
- **Behavior**: Auto-reconnect on disconnect, clean up on unmount
