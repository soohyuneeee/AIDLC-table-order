# Component Methods

## 1. API Router Endpoints

### auth_router (/api/auth)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| POST | /admin/login | StoreLoginRequest (store_id, username, password) | TokenResponse (access_token) | Admin login |
| POST | /table/login | TableLoginRequest (store_id, table_number, password) | TokenResponse (access_token, table_id, session_id) | Table tablet login |

### menu_router (/api/menus)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| GET | / | category_id (optional) | List[MenuItemResponse] | List menus (with daily sales count) |
| GET | /categories | - | List[CategoryResponse] | List all categories |
| GET | /{menu_id} | menu_id | MenuItemResponse | Get menu detail |
| POST | / | MenuItemCreate | MenuItemResponse | Create menu item (admin) |
| PUT | /{menu_id} | MenuItemUpdate | MenuItemResponse | Update menu item (admin) |
| DELETE | /{menu_id} | menu_id | SuccessResponse | Delete menu item (admin) |
| PUT | /order | List[MenuOrderUpdate] | SuccessResponse | Update display order (admin) |
| POST | /categories | CategoryCreate | CategoryResponse | Create category (admin) |

### order_router (/api/orders)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| POST | / | OrderCreate (table_id, session_id, items) | OrderResponse (order_number) | Create new order |
| GET | /table/{table_id} | table_id, session_id | List[OrderResponse] | Get orders for table session |
| PUT | /{order_id}/status | OrderStatusUpdate (status) | OrderResponse | Update order status (admin) |
| DELETE | /{order_id} | order_id | SuccessResponse | Delete order (admin) |
| GET | /history/{table_id} | table_id, date_from, date_to | List[OrderHistoryResponse] | Get past order history (admin) |

### table_router (/api/tables)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| GET | / | - | List[TableInfoResponse] | List all tables (admin) |
| POST | / | TableCreate (table_number, password) | TableInfoResponse | Create/setup table (admin) |
| POST | /{table_id}/complete | table_id | SuccessResponse | End table session (admin) |
| GET | /{table_id}/summary | table_id | TableSummaryResponse (total_amount, order_count) | Get table summary |

### combo_router (/api/combos)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| GET | / | - | List[SecretComboResponse] | List all combos (admin) |
| POST | / | SecretComboCreate | SecretComboResponse | Create combo (admin) |
| PUT | /{combo_id} | SecretComboUpdate | SecretComboResponse | Update combo (admin) |
| DELETE | /{combo_id} | combo_id | SuccessResponse | Delete combo (admin) |
| PUT | /{combo_id}/toggle | combo_id | SecretComboResponse | Enable/disable combo (admin) |
| POST | /check | CartCheckRequest (menu_item_ids) | ComboCheckResponse (matched_combos) | Check cart for secret combos |

### music_router (/api/music)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| POST | / | MusicRequestCreate (table_id, song_title, artist_name) | MusicRequestResponse | Submit music request |
| GET | / | - | List[MusicRequestResponse] | Get music request queue (admin) |
| PUT | /{request_id}/approve | request_id | MusicRequestResponse | Approve request (admin) |
| DELETE | /{request_id} | request_id | SuccessResponse | Dismiss request (admin) |

### sse_router (/api/sse)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| GET | /orders | store_id (from JWT) | EventStream | SSE stream for order updates (admin) |
| GET | /table/{table_id} | table_id | EventStream | SSE stream for table order status updates (customer) |

### upload_router (/api/upload)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| POST | /image | file (multipart) | UploadResponse (image_url) | Upload image to S3 |

### stats_router (/api/stats)
| Method | Endpoint | Input | Output | Purpose |
|---|---|---|---|---|
| GET | /daily-sales | - | Dict[menu_id, count] | Get today's sales count per menu |

---

## 2. Service Layer Methods

### AuthService
| Method | Input | Output | Purpose |
|---|---|---|---|
| admin_login | store_id, username, password | TokenResponse | Validate admin credentials, issue JWT |
| table_login | store_id, table_number, password | TokenResponse | Validate table credentials, create/get session, issue JWT |
| verify_token | token | TokenPayload | Validate and decode JWT |
| check_rate_limit | identifier | bool | Check if login attempts exceed limit |

### MenuService
| Method | Input | Output | Purpose |
|---|---|---|---|
| get_menus | category_id? | List[MenuItem] | Get menus with optional category filter |
| get_menu | menu_id | MenuItem | Get single menu item |
| create_menu | MenuItemCreate | MenuItem | Create new menu item |
| update_menu | menu_id, MenuItemUpdate | MenuItem | Update menu item |
| delete_menu | menu_id | None | Delete menu item |
| update_display_order | List[MenuOrderUpdate] | None | Reorder menu items |
| get_categories | - | List[Category] | Get all categories |
| create_category | CategoryCreate | Category | Create new category |

### OrderService
| Method | Input | Output | Purpose |
|---|---|---|---|
| create_order | OrderCreate | Order | Create order, update daily stats, broadcast SSE |
| get_table_orders | table_id, session_id | List[Order] | Get current session orders |
| update_order_status | order_id, status | Order | Update status, broadcast SSE |
| delete_order | order_id | None | Delete order, recalculate total, broadcast SSE |
| get_order_history | table_id, date_from?, date_to? | List[OrderHistory] | Get archived orders |
| archive_session_orders | table_id, session_id | None | Move current orders to history |

### TableService
| Method | Input | Output | Purpose |
|---|---|---|---|
| get_tables | - | List[TableInfo] | Get all tables with summary |
| create_table | TableCreate | TableInfo | Setup new table |
| complete_session | table_id | None | End session, archive orders, reset |
| get_table_summary | table_id | TableSummary | Get total amount and order count |

### ComboService
| Method | Input | Output | Purpose |
|---|---|---|---|
| get_combos | - | List[SecretCombo] | Get all combos |
| create_combo | SecretComboCreate | SecretCombo | Create new combo |
| update_combo | combo_id, SecretComboUpdate | SecretCombo | Update combo |
| delete_combo | combo_id | None | Delete combo |
| toggle_combo | combo_id | SecretCombo | Enable/disable combo |
| check_cart | menu_item_ids | List[MatchedCombo] | Check if cart matches any active combos |

### MusicService
| Method | Input | Output | Purpose |
|---|---|---|---|
| create_request | MusicRequestCreate | MusicRequest | Submit request (check spam limit) |
| get_queue | - | List[MusicRequest] | Get pending requests |
| approve_request | request_id | MusicRequest | Mark as approved |
| dismiss_request | request_id | None | Remove from queue |

### SSEService
| Method | Input | Output | Purpose |
|---|---|---|---|
| subscribe_orders | store_id | AsyncGenerator | Subscribe to order events |
| subscribe_table | table_id | AsyncGenerator | Subscribe to table-specific events |
| broadcast_order_event | event_type, order_data | None | Broadcast to all order subscribers |
| broadcast_table_event | table_id, event_type, data | None | Broadcast to specific table |

### UploadService
| Method | Input | Output | Purpose |
|---|---|---|---|
| upload_image | file | str (url) | Upload to S3, return URL |

### StatsService
| Method | Input | Output | Purpose |
|---|---|---|---|
| get_daily_sales | - | Dict[int, int] | Get today's order count per menu_id |
| increment_sales | menu_id, quantity | None | Increment daily count (called on order creation) |
