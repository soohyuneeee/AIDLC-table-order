# Domain Entities - Unit 1: Core MVP

## Entity Relationship Overview

```
Store 1---* TableInfo 1---* TableSession 1---* Order 1---* OrderItem
Store 1---* Category 1---* MenuItem
TableSession 1---* OrderHistory 1---* OrderHistoryItem
```

---

## Entity: Store

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Store unique ID |
| name | VARCHAR(100) | NOT NULL | Store name |
| username | VARCHAR(50) | NOT NULL, UNIQUE | Admin login username |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt hashed password |
| created_at | DATETIME | NOT NULL, DEFAULT NOW | Creation timestamp |

---

## Entity: TableInfo

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Table unique ID |
| store_id | INT | FK -> Store.id, NOT NULL | Owning store |
| table_number | INT | NOT NULL | Table display number |
| password_hash | VARCHAR(255) | NOT NULL | bcrypt hashed table password |
| created_at | DATETIME | NOT NULL, DEFAULT NOW | Creation timestamp |

**Unique Constraint**: (store_id, table_number)

---

## Entity: TableSession

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Session unique ID |
| table_id | INT | FK -> TableInfo.id, NOT NULL | Associated table |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Active session flag |
| started_at | DATETIME | NOT NULL, DEFAULT NOW | Session start time |
| completed_at | DATETIME | NULLABLE | Session completion time |

**State Lifecycle**:
- **Active** (is_active=true): Session in progress, orders can be placed
- **Completed** (is_active=false, completed_at set): Session ended, orders archived

**Rule**: Only ONE active session per table at any time.

---

## Entity: Category

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Category unique ID |
| store_id | INT | FK -> Store.id, NOT NULL | Owning store |
| name | VARCHAR(50) | NOT NULL | Category display name |
| display_order | INT | NOT NULL, DEFAULT 0 | Sort order |

**Unique Constraint**: (store_id, name)

---

## Entity: MenuItem

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Menu item unique ID |
| category_id | INT | FK -> Category.id, NOT NULL | Category |
| name | VARCHAR(100) | NOT NULL | Item name |
| price | INT | NOT NULL, CHECK >= 0 | Price in KRW (won) |
| description | TEXT | NULLABLE | Item description |
| image_url | VARCHAR(500) | NULLABLE | S3 image URL |
| display_order | INT | NOT NULL, DEFAULT 0 | Sort order within category |
| is_active | BOOLEAN | NOT NULL, DEFAULT TRUE | Active/visible flag |
| created_at | DATETIME | NOT NULL, DEFAULT NOW | Creation timestamp |

---

## Entity: Order

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Order unique ID |
| table_id | INT | FK -> TableInfo.id, NOT NULL | Ordering table |
| session_id | INT | FK -> TableSession.id, NOT NULL | Current session |
| order_number | VARCHAR(20) | NOT NULL, UNIQUE | Human-readable order number |
| status | ENUM('pending','preparing','completed') | NOT NULL, DEFAULT 'pending' | Order status |
| total_amount | INT | NOT NULL, CHECK >= 0 | Total in KRW |
| created_at | DATETIME | NOT NULL, DEFAULT NOW | Order timestamp |

**Order Number Format**: `ORD-{YYYYMMDD}-{sequential_number}` (e.g., ORD-20260319-001)

**Status Lifecycle**:
```
pending --> preparing --> completed
```
- Forward-only transitions (no backward)
- Each transition broadcasts SSE event

---

## Entity: OrderItem

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Line item ID |
| order_id | INT | FK -> Order.id, NOT NULL, CASCADE | Parent order |
| menu_item_id | INT | FK -> MenuItem.id, NULLABLE | Original menu reference |
| menu_name | VARCHAR(100) | NOT NULL | Snapshot of menu name at order time |
| quantity | INT | NOT NULL, CHECK >= 1 | Quantity ordered |
| unit_price | INT | NOT NULL, CHECK >= 0 | Price per unit at order time |

**Note**: menu_name and unit_price are snapshots - they preserve the value at order time even if menu item is later updated or deleted.

---

## Entity: OrderHistory

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | History record ID |
| table_id | INT | FK -> TableInfo.id, NOT NULL | Original table |
| session_id | INT | NOT NULL | Original session ID |
| order_number | VARCHAR(20) | NOT NULL | Original order number |
| status | VARCHAR(20) | NOT NULL | Final status |
| total_amount | INT | NOT NULL | Total amount |
| created_at | DATETIME | NOT NULL | Original order time |
| archived_at | DATETIME | NOT NULL, DEFAULT NOW | When archived |

---

## Entity: OrderHistoryItem

| Field | Type | Constraints | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | History item ID |
| order_history_id | INT | FK -> OrderHistory.id, NOT NULL, CASCADE | Parent history |
| menu_name | VARCHAR(100) | NOT NULL | Menu name snapshot |
| quantity | INT | NOT NULL | Quantity |
| unit_price | INT | NOT NULL | Unit price snapshot |
