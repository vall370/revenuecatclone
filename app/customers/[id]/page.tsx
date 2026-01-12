'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { useCustomer, useSubscriptions } from '@/hooks/use-api';
import { getSubscriptionStatus } from '@/lib/metrics';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';
import {
  ArrowLeft,
  User,
  Calendar,
  DollarSign,
  CreditCard,
  Activity,
  Mail,
  Smartphone,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  BarChart3
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

// Mock detailed customer data
const generateMockCustomerHistory = () => {
  const data = [];
  const baseRevenue = 100;
  
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      revenue: Math.round(baseRevenue + (Math.random() - 0.5) * 50),
      events: Math.floor(Math.random() * 10),
    });
  }
  
  return data;
};

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = params.id as string;
  
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { customer, loading: customerLoading, error } = useCustomer(user?.projectId || null, customerId);
  const { subscriptions } = useSubscriptions(user?.projectId || null);
  
  const [customerHistory] = useState(generateMockCustomerHistory());

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading || customerLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div>Loading customer details...</div>
        </div>
      </AppLayout>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Mock customer data if API doesn't return data
  const mockCustomer = {
    id: customerId,
    email: 'customer@example.com',
    first_seen_at: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60),
    last_seen_at: Math.floor(Date.now() / 1000) - (2 * 60 * 60),
    entitlements: [
      {
        id: 'ent_1',
        display_name: 'Premium Features',
        lookup_key: 'premium',
        created_at: Math.floor(Date.now() / 1000) - (15 * 24 * 60 * 60),
      }
    ]
  };

  const customerData = customer || mockCustomer;
  const customerSubscriptions = subscriptions?.filter(sub => sub.customer_id === customerId) || [];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/customers')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Customers
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customer Details</h1>
              <p className="text-gray-600">ID: {customerData.id}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Mail className="h-4 w-4 mr-2" />
              Send Email
            </Button>
            <Button variant="outline" size="sm">
              Export Data
            </Button>
          </div>
        </div>

        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <p className="text-red-600">Failed to load customer data: {error}</p>
            </CardContent>
          </Card>
        )}

        {/* Customer Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Customer Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Customer ID</label>
                  <p className="font-mono text-sm">{customerData.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p>{customerData.email || 'Not provided'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">First Seen</label>
                  <p>{formatDate(new Date((customerData.first_seen_at || 0) * 1000).toISOString())}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Last Seen</label>
                  <p>{formatRelativeTime(new Date((customerData.last_seen_at || 0) * 1000).toISOString())}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Total Entitlements</label>
                <p className="text-2xl font-bold">{customerData.entitlements?.length || 0}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Active Subscriptions</label>
                <p className="text-2xl font-bold text-green-600">
                  {customerSubscriptions.filter(sub => sub.status === 'active').length}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Customer Since</label>
                <p className="text-sm">
                  {Math.floor((Date.now() / 1000 - (customerData.first_seen_at || 0)) / (24 * 60 * 60))} days
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Entitlements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5" />
              Entitlements ({customerData.entitlements?.length || 0})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {customerData.entitlements && customerData.entitlements.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Entitlement</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Key</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Created</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerData.entitlements.map((entitlement: any) => (
                      <tr key={entitlement.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="font-medium">{entitlement.display_name || entitlement.id}</div>
                        </td>
                        <td className="py-3 px-4">
                          <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                            {entitlement.lookup_key || 'N/A'}
                          </code>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatDate(new Date((entitlement.created_at || 0) * 1000).toISOString())}
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No entitlements found for this customer</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscriptions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Subscriptions ({customerSubscriptions.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {customerSubscriptions.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Subscription ID</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Product</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Period</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Store</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerSubscriptions.map((subscription: any) => {
                      const status = getSubscriptionStatus(subscription);
                      return (
                        <tr key={subscription.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <code className="text-sm">{subscription.id}</code>
                          </td>
                          <td className="py-3 px-4">
                            {subscription.product_id || 'Unknown'}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${status.color}-100 text-${status.color}-800`}>
                              {status.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {subscription.current_period_starts_at && subscription.current_period_ends_at ? (
                              <>
                                {formatDate(new Date(subscription.current_period_starts_at * 1000).toISOString())} - {' '}
                                {formatDate(new Date(subscription.current_period_ends_at * 1000).toISOString())}
                              </>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span className="capitalize">{subscription.store || 'Unknown'}</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No subscriptions found for this customer</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Customer Activity (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={customerHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="events" 
                  stroke="#3b82f6" 
                  fill="#3b82f6" 
                  fillOpacity={0.1}
                  name="Events"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}