export type UserRole = 'customer' | 'admin';
export type UserStatus = 'active' | 'disabled';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface UserWithProfile extends User {
  first_name: string;
  last_name: string;
  phone: string;
  avatar_url: string;
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: UserRole;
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
  images?: ProductImage[];
  primary_image?: string;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: number;
  user_id: number;
  full_name: string;
  phone: string;
  street_address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  name: string;
  slug: string;
  price: number;
  discount_price: number | null;
  stock_quantity: number;
  image_url: string;
  subtotal: number;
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
  image_url: string;
  created_at: string;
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
  user_email?: string;
  user_name?: string;
  status: OrderStatus;
  subtotal: number;
  shipping_cost: number;
  total_amount: number;
  shipping_address: {
    full_name: string;
    phone: string;
    street_address: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
  };
  payment_method: string;
  payment_status: string;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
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
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  error?: string;
  errors?: Record<string, string[]>;
}
