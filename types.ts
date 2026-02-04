
export enum Role {
  Admin = '管理員',
  Helper = '小幫手',
}

export interface User {
  id: string;
  name: string;
  username: string;
  passwordHash: string; // Base64 encoded for simple obfuscation
  role: Role;
}

export interface Region {
  id: string;
  name: string;
}

export enum ProductStatus {
  Listed = '上架',
  Delisted = '下架',
}

export interface Product {
  id: string;
  regionId: string;
  name: string;
  status: ProductStatus;
  cost: number;
  profit: number;
  price: number;
  quantity: number;
}

export enum OrderStatus {
  Preparing = '備貨中',
  Shipping = '出貨中',
  Completed = '完成出貨',
}

export interface OrderItem {
  productId: string;
  quantity: number;
  priceAtOrder: number; // Price at the time of order
}

export interface Customer {
  name: string;
  contact: string;
  paymentLastFive: string;
}

export interface Order {
  id: string;
  customer: Customer;
  items: OrderItem[];
  status: OrderStatus;
  createdAt: string;
}

export interface Log {
  id: string;
  timestamp: string;
  user: string;
  action: string;
}

export type Page = 'dashboard' | 'products' | 'orders' | 'inventory' | 'shipments' | 'import' | 'logs' | 'accounts';
