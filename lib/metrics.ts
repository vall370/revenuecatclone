import { components } from '../api-types';

type Subscription = components['schemas']['Subscription'];
type Product = components['schemas']['Product'];

// Revenue calculation utilities
export function calculateMRR(subscriptions: Subscription[]): number {
  return subscriptions
    .filter(sub => sub.status === 'active')
    .reduce((total, sub) => {
      // This would need product price data
      // For now, return a placeholder calculation
      return total + 0;
    }, 0);
}

export function calculateARR(mrr: number): number {
  return mrr * 12;
}

export function calculateChurnRate(subscriptions: Subscription[], period: 'monthly' | 'annual' = 'monthly'): number {
  const now = Date.now() / 1000;
  const periodStart = period === 'monthly' 
    ? now - (30 * 24 * 60 * 60) 
    : now - (365 * 24 * 60 * 60);

  const startOfPeriodSubs = subscriptions.filter(sub => 
    sub.current_period_starts_at && sub.current_period_starts_at <= periodStart
  );

  const cancelledThisPeriod = subscriptions.filter(sub => 
    sub.status === 'cancelled' && 
    sub.current_period_ends_at && 
    sub.current_period_ends_at >= periodStart && 
    sub.current_period_ends_at <= now
  );

  if (startOfPeriodSubs.length === 0) return 0;
  return (cancelledThisPeriod.length / startOfPeriodSubs.length) * 100;
}

export function calculateLTV(averageRevenue: number, churnRate: number): number {
  if (churnRate === 0) return 0;
  return averageRevenue / (churnRate / 100);
}

export function getSubscriptionStatus(subscription: Subscription): {
  status: string;
  color: string;
  description: string;
} {
  const now = Date.now() / 1000;
  
  if (subscription.status === 'active') {
    return {
      status: 'Active',
      color: 'green',
      description: 'Subscription is active and billing normally'
    };
  }
  
  if (subscription.status === 'cancelled') {
    return {
      status: 'Cancelled',
      color: 'red',
      description: 'Subscription has been cancelled'
    };
  }

  if (subscription.current_period_ends_at && subscription.current_period_ends_at < now) {
    return {
      status: 'Expired',
      color: 'red',
      description: 'Subscription has expired'
    };
  }

  return {
    status: 'Unknown',
    color: 'gray',
    description: 'Status unknown'
  };
}

export function groupSubscriptionsByPeriod(subscriptions: Subscription[], groupBy: 'day' | 'week' | 'month' = 'month') {
  const groups: { [key: string]: Subscription[] } = {};
  
  subscriptions.forEach(sub => {
    if (!sub.current_period_starts_at) return;
    
    const date = new Date(sub.current_period_starts_at * 1000);
    let key: string;
    
    switch (groupBy) {
      case 'day':
        key = date.toISOString().split('T')[0];
        break;
      case 'week':
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
        break;
      case 'month':
      default:
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        break;
    }
    
    if (!groups[key]) groups[key] = [];
    groups[key].push(sub);
  });
  
  return groups;
}

export function calculateConversionRate(trials: number, conversions: number): number {
  if (trials === 0) return 0;
  return (conversions / trials) * 100;
}

export function generateRevenueChartData(subscriptions: Subscription[], timeframe: number = 30) {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - (timeframe * 24 * 60 * 60 * 1000));
  
  const chartData = [];
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    const dayKey = currentDate.toISOString().split('T')[0];
    const dayStart = currentDate.getTime() / 1000;
    const dayEnd = dayStart + (24 * 60 * 60);
    
    const activeSubs = subscriptions.filter(sub => 
      sub.current_period_starts_at && sub.current_period_starts_at <= dayEnd &&
      (!sub.current_period_ends_at || sub.current_period_ends_at > dayStart)
    );
    
    const newSubs = subscriptions.filter(sub =>
      sub.current_period_starts_at && 
      sub.current_period_starts_at >= dayStart && 
      sub.current_period_starts_at < dayEnd
    );
    
    chartData.push({
      date: dayKey,
      activeSubscriptions: activeSubs.length,
      newSubscriptions: newSubs.length,
      // Revenue would be calculated with product pricing
      revenue: 0
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return chartData;
}

// Mock data generators for development
export function generateMockMetrics() {
  return {
    totalRevenue: 125430.50,
    monthlyRevenue: 8200.00,
    totalSubscribers: 2847,
    activeSubscribers: 2234,
    activeTrials: 324,
    conversionRate: 68.5,
    churnRate: 5.2,
    averageLTV: 234.50,
    mrr: 15678.00,
    arr: 188136.00,
    revenueGrowth: 12.4,
    subscriberGrowth: 8.9
  };
}

export function generateMockChartData(days: number = 30) {
  const data = [];
  const baseRevenue = 5000;
  const baseSubscribers = 2000;
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const variance = (Math.random() - 0.5) * 0.2;
    const growth = (days - i) / days * 0.3;
    
    data.push({
      date: date.toISOString().split('T')[0],
      revenue: Math.round(baseRevenue * (1 + growth + variance)),
      subscribers: Math.round(baseSubscribers * (1 + growth + variance)),
      trials: Math.round(50 + Math.random() * 30),
      conversions: Math.round(25 + Math.random() * 15)
    });
  }
  
  return data;
}