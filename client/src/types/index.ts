export type UserRole = 'customer' | 'admin';
export type UserStatus = 'active' | 'disabled';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  status: UserStatus;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  product_count?: number;
  created_at: string;
}

export interface ProductImage {
  id: number;
  product_id: number;
  image_url: string;
  is_primary: boolean;
  display_order: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  discount_price: number | null;
  stock_quantity: number;
  category_id: number | null;
  category_name?: string;
  category_slug?: string;
  is_featured: boolean;
  is_active: boolean;
  rating_avg: number;
  rating_count: number;
  primary_image?: string;
  images?: ProductImage[];
  relatedProducts?: Product[];
  created_at: string;
  updated_at?: string;
}

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  slug: string;
  price: number;
  discountPrice: number | null;
  unitPrice: number;
  stockQuantity: number;
  isActive: boolean;
  imageUrl: string;
  quantity: number;
  subtotal: number;
}

export interface Cart {
  cartId: number;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  shippingCost: number;
  total: number;
}

export interface WishlistItem {
  id: number;
  wishlist_id: number;
  product_id: number;
  name: string;
  slug: string;
  price: number;
  discount_price: number | null;
  stock_quantity: number;
  rating_avg: number;
  rating_count: number;
  imageUrl: string;
  created_at: string;
}

export interface Address {
  id: number;
  user_id?: number;
  full_name: string;
  phone: string;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at?: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  product_price: number;
  product_image: string;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_email?: string;
  first_name?: string;
  last_name?: string;
  customer_phone?: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  shipping_address: {
    fullName?: string;
    full_name?: string;
    phone: string;
    streetAddress?: string;
    street_address?: string;
    city: string;
    state: string;
    postalCode?: string;
    postal_code?: string;
    country: string;
  };
  payment_method: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  item_count?: number;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  comment: string;
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  email?: string;
  product_name?: string;
  product_slug?: string;
  created_at: string;
  updated_at: string;
}

export interface ReviewStats {
  average: number;
  count: number;
  breakdown: Record<number, number>;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  statusCounts: Record<OrderStatus, number>;
  recentOrders: Order[];
  recentUsers: Array<{
    id: number;
    email: string;
    role: UserRole;
    status: UserStatus;
    first_name: string;
    last_name: string;
    avatar_url: string;
    created_at: string;
  }>;
  bestSellingProducts: Array<{
    product_id: number;
    product_name: string;
    units_sold: number;
    total_sales: number;
    primary_image: string;
  }>;
}
