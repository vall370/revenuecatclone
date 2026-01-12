export interface App {
  id: string;
  name: string;
  platform: 'ios' | 'android';
  bundleId: string;
  createdAt: string;
  isActive: boolean;
}

export interface Product {
  id: string;
  appId: string;
  identifier: string;
  name: string;
  type: 'subscription' | 'consumable' | 'non_consumable';
  price: number;
  currency: string;
  isActive: boolean;
  createdAt: string;
}

export interface Subscription {
  id: string;
  productId: string;
  customerId: string;
  status: 'active' | 'expired' | 'cancelled' | 'in_trial';
  startDate: string;
  endDate?: string;
  renewalDate?: string;
  cancelledAt?: string;
  trialEndDate?: string;
}

export interface Customer {
  id: string;
  appUserId: string;
  email?: string;
  firstSeen: string;
  lastSeen: string;
  totalRevenue: number;
  subscriptions: Subscription[];
}

export interface RevenueData {
  date: string;
  revenue: number;
  subscriptions: number;
  trials: number;
  conversions: number;
}

export interface DashboardMetrics {
  totalRevenue: number;
  totalSubscribers: number;
  activeTrials: number;
  conversionRate: number;
  revenueGrowth: number;
  subscriberGrowth: number;
  revenueChart: RevenueData[];
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
}