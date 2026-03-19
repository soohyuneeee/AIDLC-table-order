export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface TableTokenResponse extends TokenResponse {
  table_id: number;
  session_id: number;
}

export interface Category {
  id: number;
  store_id: number;
  name: string;
  display_order: number;
}

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  price: number;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

export interface OrderItem {
  id: number;
  menu_item_id: number | null;
  menu_name: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  table_id: number;
  session_id: number;
  order_number: string;
  status: 'pending' | 'preparing' | 'completed';
  total_amount: number;
  created_at: string;
  items: OrderItem[];
}

export interface OrderHistoryItem {
  id: number;
  menu_name: string;
  quantity: number;
  unit_price: number;
}

export interface OrderHistoryRecord {
  id: number;
  table_id: number;
  session_id: number;
  order_number: string;
  status: string;
  total_amount: number;
  created_at: string;
  archived_at: string;
  items: OrderHistoryItem[];
}

export interface TableInfo {
  id: number;
  store_id: number;
  table_number: number;
  created_at: string;
}

export interface TableSummary {
  table_id: number;
  total_amount: number;
  order_count: number;
  session_id: number | null;
}

export interface CartItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
}

export interface SSEEvent {
  event: string;
  data: any;
}
