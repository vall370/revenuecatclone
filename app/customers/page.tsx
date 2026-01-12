'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAuth } from '@/lib/auth-context';
import { useCustomers, useSubscriptions } from '@/hooks/use-api';
import { getSubscriptionStatus } from '@/lib/metrics';
import { formatCurrency, formatDate, formatRelativeTime } from '@/lib/utils';
import { 
  Users, 
  Search, 
  Filter, 
  Eye, 
  MoreHorizontal, 
  DollarSign,
  Calendar,
  TrendingUp,
  UserPlus,
  Download,
  BarChart3
} from 'lucide-react';

// Mock data for demo
const mockCustomers: Customer[] = [
  {
    id: '1',
    appUserId: 'user_123456',
    email: 'john.doe@example.com',
    firstSeen: '2024-01-15T10:00:00Z',
    lastSeen: '2024-06-10T15:30:00Z',
    totalRevenue: 119.88,
    subscriptions: [
      {
        id: 'sub_1',
        productId: '1',
        customerId: '1',
        status: 'active',
        startDate: '2024-01-20T10:00:00Z',
        renewalDate: '2024-07-20T10:00:00Z',
      },
    ],
  },
  {
    id: '2',
    appUserId: 'user_789012',
    email: 'jane.smith@example.com',
    firstSeen: '2024-02-05T14:30:00Z',
    lastSeen: '2024-06-11T09:15:00Z',
    totalRevenue: 299.94,
    subscriptions: [
      {
        id: 'sub_2',
        productId: '2',
        customerId: '2',
        status: 'active',
        startDate: '2024-02-10T14:30:00Z',
        renewalDate: '2024-08-10T14:30:00Z',
      },
    ],
  },
  {
    id: '3',
    appUserId: 'user_345678',
    email: 'bob.wilson@example.com',
    firstSeen: '2024-03-10T11:45:00Z',
    lastSeen: '2024-05-20T16:20:00Z',
    totalRevenue: 19.98,
    subscriptions: [
      {
        id: 'sub_3',
        productId: '3',
        customerId: '3',
        status: 'cancelled',
        startDate: '2024-03-15T11:45:00Z',
        endDate: '2024-05-15T11:45:00Z',
        cancelledAt: '2024-05-10T10:00:00Z',
      },
    ],
  },
  {
    id: '4',
    appUserId: 'user_901234',
    firstSeen: '2024-05-01T08:30:00Z',
    lastSeen: '2024-06-12T12:00:00Z',
    totalRevenue: 0,
    subscriptions: [
      {
        id: 'sub_4',
        productId: '1',
        customerId: '4',
        status: 'in_trial',
        startDate: '2024-05-01T08:30:00Z',
        trialEndDate: '2024-05-08T08:30:00Z',
      },
    ],
  },
];

export default function CustomersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState('lastSeen');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const router = useRouter();
  
  // Use real API hooks with fallback to mock data
  const { customers: apiCustomers, loading: customersLoading, error: customersError } = useCustomers(user?.projectId || null);
  const { subscriptions } = useSubscriptions(user?.projectId || null);

  // Fallback to mock data if API fails or returns empty
  const customers = (apiCustomers && apiCustomers.length > 0) ? apiCustomers : mockCustomers;
  const loading = authLoading || customersLoading;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  const getCustomerStatus = (customer: any) => {
    if (!customer.entitlements) return 'inactive';
    
    // Check if customer has any active entitlements
    const hasActiveEntitlements = customer.entitlements.some((ent: any) => ent.status === 'active');
    if (hasActiveEntitlements) return 'active';
    
    // For mock data compatibility
    if (customer.subscriptions) {
      const activeSubscriptions = customer.subscriptions.filter((sub: any) => sub.status === 'active');
      const trialSubscriptions = customer.subscriptions.filter((sub: any) => sub.status === 'in_trial');
      
      if (activeSubscriptions.length > 0) return 'active';
      if (trialSubscriptions.length > 0) return 'trial';
    }
    
    return 'inactive';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'trial':
        return 'bg-blue-100 text-blue-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateCustomerLTV = (customer: any) => {
    // Mock LTV calculation for demo
    return customer.totalRevenue || 0;
  };

  const filteredAndSortedCustomers = customers
    .filter(customer => {
      const matchesSearch = !searchTerm || 
        (customer.id && customer.id.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const customerStatus = getCustomerStatus(customer);
      const matchesStatus = statusFilter === 'all' || customerStatus === statusFilter;
      
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'revenue':
          aValue = calculateCustomerLTV(a);
          bValue = calculateCustomerLTV(b);
          break;
        case 'firstSeen':
          aValue = new Date(a.first_seen_at || a.firstSeen || 0).getTime();
          bValue = new Date(b.first_seen_at || b.firstSeen || 0).getTime();
          break;
        case 'lastSeen':
        default:
          aValue = new Date(a.last_seen_at || a.lastSeen || 0).getTime();
          bValue = new Date(b.last_seen_at || b.lastSeen || 0).getTime();
          break;
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Calculate customer analytics
  const totalCustomers = customers.length;
  const activeCustomers = customers.filter(c => getCustomerStatus(c) === 'active').length;
  const trialCustomers = customers.filter(c => getCustomerStatus(c) === 'trial').length;
  const totalRevenue = customers.reduce((sum, c) => sum + calculateCustomerLTV(c), 0);
  const averageLTV = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading customers...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
            <p className="text-gray-600">Manage your subscribers and users</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <UserPlus className="h-4 w-4 mr-2" />
              Add Customer
            </Button>
          </div>
        </div>

        {/* API Error Banner */}
        {customersError && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <p className="text-red-600">
                <strong>API Error:</strong> {customersError} - Using demo data instead.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Filters and Search */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search by customer ID or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="inactive">Inactive</option>
            </Select>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="lastSeen">Last Seen</option>
              <option value="firstSeen">First Seen</option>
              <option value="revenue">Revenue</option>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>
        </div>

        {/* Enhanced Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCustomers}</div>
              <p className="text-xs text-muted-foreground">All registered users</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscribers</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{activeCustomers}</div>
              <p className="text-xs text-muted-foreground">
                {totalCustomers > 0 ? Math.round((activeCustomers / totalCustomers) * 100) : 0}% of total
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Trial Users</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{trialCustomers}</div>
              <p className="text-xs text-muted-foreground">Users in trial period</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(totalRevenue)}</div>
              <p className="text-xs text-muted-foreground">Lifetime customer value</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average LTV</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(averageLTV)}</div>
              <p className="text-xs text-muted-foreground">Per customer</p>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Customers Table */}
        <Card>
          <CardHeader>
            <CardTitle>Customers ({filteredAndSortedCustomers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredAndSortedCustomers.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Customer</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">LTV</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">First Seen</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Last Seen</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Entitlements</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAndSortedCustomers.map((customer) => {
                      const status = getCustomerStatus(customer);
                      const ltv = calculateCustomerLTV(customer);
                      const entitlementCount = customer.entitlements?.length || customer.subscriptions?.length || 0;
                      
                      return (
                        <tr key={customer.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium text-gray-900">
                                {customer.id || customer.appUserId || 'Unknown ID'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {customer.email || 'No email provided'}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium">{formatCurrency(ltv)}</span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {formatDate(customer.first_seen_at || customer.firstSeen || '2024-01-01')}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {formatRelativeTime(customer.last_seen_at || customer.lastSeen || '2024-06-01')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-gray-600">
                              {entitlementCount} {entitlementCount === 1 ? 'entitlement' : 'entitlements'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-1">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => router.push(`/customers/${customer.id}`)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || statusFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Your customers will appear here once they start using your app.'}
                </p>
                {(!searchTerm && statusFilter === 'all') && (
                  <Button variant="outline" onClick={() => router.push('/apps')}>
                    Set up your first app
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}