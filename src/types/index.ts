export type UserRole = 'customer' | 'owner';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  description: string;
  price: number;
  discount_price: number | null;
  category_id: string | null;
  image_url: string | null;
  stock: number;
  is_available: boolean;
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
  category?: Pick<Category, 'id' | 'name' | 'slug'> | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Ready'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Unpaid' | 'Cash on Delivery' | 'Payment Confirmed';

export type SheetsSyncStatus = 'Not Configured' | 'Pending' | 'Synced' | 'Failed';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  order_id: string;
  user_id: string | null;
  customer_name: string;
  customer_mobile: string;
  customer_email: string | null;
  delivery_address: string;
  notes: string | null;
  subtotal: number;
  total_amount: number;
  payment_method: 'Cash on Delivery' | 'Manual Confirmation';
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  sheets_sync_status: SheetsSyncStatus;
  sheets_synced_at: string | null;
  sheets_sync_error: string | null;
  ordered_at: string;
  updated_at: string;
  items?: OrderItem[];
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  note: string | null;
  changed_by: string | null;
  created_at: string;
}

export interface NotificationRecord {
  id: string;
  order_id: string | null;
  channel: 'WhatsApp Link' | 'Browser' | 'In-App';
  recipient: string | null;
  message: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  created_at: string;
}

export interface OrderInput {
  customer_name: string;
  customer_mobile: string;
  customer_email: string | null;
  delivery_address: string;
  notes?: string;
  payment_method: 'Cash on Delivery' | 'Manual Confirmation';
  items: Array<{ product_id: string; quantity: number }>;
}

export interface SheetOrderRow {
  'Order ID': string;
  'Customer Name': string;
  'Mobile Number': string;
  Email: string;
  'Product Name': string;
  Quantity: number | string;
  Amount: number | string;
  'Delivery Address': string;
  'Payment Status': string;
  'Order Status': string;
  'Order Date': string;
  'Last Updated': string;
}
