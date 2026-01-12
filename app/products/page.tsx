'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAuth } from '@/lib/auth-context';
import { useApps } from '@/hooks/use-api';
import { ProductCreateForm } from '@/components/forms/product-create-form';
import { formatCurrency, formatDate } from '@/lib/utils';
import { 
  Plus, 
  Package, 
  Edit, 
  MoreHorizontal, 
  Search,
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Percent,
  Filter,
  Download,
  Eye
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

// Enhanced mock data with analytics
const mockProducts = [
  {
    id: '1',
    app_id: '1',
    store_identifier: 'premium_monthly',
    display_name: 'Premium Monthly',
    type: 'subscription',
    status: 'active',
    price: { amount: 9.99, currency: 'USD', formatted: '$9.99' },
    created_at: Math.floor(new Date('2024-01-20T10:00:00Z').getTime() / 1000),
    // Analytics data (mock)
    analytics: {
      totalRevenue: 4599.50,
      totalSubscribers: 461,
      conversionRate: 23.5,
      churnRate: 4.2,
      avgRevenuePerUser: 9.98,
      revenueGrowth: 15.2
    }
  },
  {
    id: '2',
    app_id: '1',
    store_identifier: 'premium_yearly',
    display_name: 'Premium Yearly',
    type: 'subscription',
    status: 'active',
    price: { amount: 99.99, currency: 'USD', formatted: '$99.99' },
    created_at: Math.floor(new Date('2024-01-20T10:30:00Z').getTime() / 1000),
    analytics: {
      totalRevenue: 8999.10,
      totalSubscribers: 90,
      conversionRate: 68.4,
      churnRate: 1.8,
      avgRevenuePerUser: 99.99,
      revenueGrowth: 28.7
    }
  },
  {
    id: '3',
    app_id: '2',
    store_identifier: 'pro_monthly',
    display_name: 'Pro Monthly',
    type: 'subscription',
    status: 'active',
    price: { amount: 19.99, currency: 'USD', formatted: '$19.99' },
    created_at: Math.floor(new Date('2024-02-05T14:00:00Z').getTime() / 1000),
    analytics: {
      totalRevenue: 2199.89,
      totalSubscribers: 110,
      conversionRate: 31.2,
      churnRate: 6.1,
      avgRevenuePerUser: 19.99,
      revenueGrowth: 8.4
    }
  },
  {
    id: '4',
    app_id: '1',
    store_identifier: 'remove_ads',
    display_name: 'Remove Ads',
    type: 'non_consumable',
    status: 'active',
    price: { amount: 2.99, currency: 'USD', formatted: '$2.99' },
    created_at: Math.floor(new Date('2024-01-25T16:00:00Z').getTime() / 1000),
    analytics: {
      totalRevenue: 716.76,
      totalSubscribers: 239,
      conversionRate: 12.8,
      churnRate: 0,
      avgRevenuePerUser: 2.99,
      revenueGrowth: 5.2
    }
  }
];

// Generate mock performance data
const generateProductPerformanceData = (productId: string) => {
  const data = [];
  for (let i = 30; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    const baseRevenue = Math.random() * 1000 + 500;
    const baseSubscribers = Math.floor(Math.random() * 50 + 20);
    
    data.push({
      date: date.toISOString().split('T')[0],
      revenue: Math.round(baseRevenue),
      subscribers: baseSubscribers,
      conversions: Math.floor(baseSubscribers * 0.3),
    });
  }
  return data;
};

export default function ProductsPage() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedApp, setSelectedApp] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [productType, setProductType] = useState<string>('all');
  const [sortBy, setSortBy] = useState('revenue');
  const [viewMode, setViewMode] = useState<'table' | 'analytics'>('table');
  
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const router = useRouter();
  const { apps } = useApps(user?.projectId || null);

  // Use mock products for demo (in real app, these would come from API)
  const products = mockProducts;
  const loading = authLoading;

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

  // Enhanced filtering and sorting
  const filteredAndSortedProducts = products
    .filter(product => {
      const matchesApp = selectedApp === 'all' || product.app_id === selectedApp;
      const matchesSearch = !searchTerm || 
        product.display_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.store_identifier.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = productType === 'all' || product.type === productType;
      
      return matchesApp && matchesSearch && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'revenue':
          return (b.analytics?.totalRevenue || 0) - (a.analytics?.totalRevenue || 0);
        case 'subscribers':
          return (b.analytics?.totalSubscribers || 0) - (a.analytics?.totalSubscribers || 0);
        case 'conversion':
          return (b.analytics?.conversionRate || 0) - (a.analytics?.conversionRate || 0);
        case 'price':
          return (b.price?.amount || 0) - (a.price?.amount || 0);
        case 'created':
        default:
          return (b.created_at || 0) - (a.created_at || 0);
      }
    });

  const getProductTypeColor = (type: string) => {
    switch (type) {
      case 'subscription':
        return 'bg-blue-100 text-blue-800';
      case 'consumable':
        return 'bg-green-100 text-green-800';
      case 'non_consumable':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProductTypeLabel = (type: string) => {
    switch (type) {
      case 'subscription':
        return 'Subscription';
      case 'consumable':
        return 'Consumable';
      case 'non_consumable':
        return 'One-time Purchase';
      default:
        return type;
    }
  };

  // Calculate overall analytics
  const totalRevenue = products.reduce((sum, p) => sum + (p.analytics?.totalRevenue || 0), 0);
  const totalSubscribers = products.reduce((sum, p) => sum + (p.analytics?.totalSubscribers || 0), 0);
  const avgConversionRate = products.length > 0 
    ? products.reduce((sum, p) => sum + (p.analytics?.conversionRate || 0), 0) / products.length 
    : 0;
  const avgChurnRate = products.filter(p => p.type === 'subscription').length > 0
    ? products.filter(p => p.type === 'subscription').reduce((sum, p) => sum + (p.analytics?.churnRate || 0), 0) / products.filter(p => p.type === 'subscription').length
    : 0;

  // Prepare chart data
  const revenueByProduct = products.map(product => ({
    name: product.display_name,
    revenue: product.analytics?.totalRevenue || 0,
    subscribers: product.analytics?.totalSubscribers || 0,
  }));

  const productTypeDistribution = [
    { 
      name: 'Subscriptions', 
      value: products.filter(p => p.type === 'subscription').length,
      color: '#3b82f6'
    },
    { 
      name: 'One-time', 
      value: products.filter(p => p.type === 'non_consumable').length,
      color: '#8b5cf6'
    },
    { 
      name: 'Consumables', 
      value: products.filter(p => p.type === 'consumable').length,
      color: '#10b981'
    },
  ].filter(item => item.value > 0);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading products...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-600">Manage your in-app purchases and subscriptions</p>
          </div>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </div>

        {/* Filter */}
        <div className="flex items-center space-x-2">
          <label className="text-sm font-medium text-gray-700">Filter by app:</label>
          <select
            value={selectedApp}
            onChange={(e) => setSelectedApp(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Apps</option>
            <option value="1">My iOS App</option>
            <option value="2">My Android App</option>
          </select>
        </div>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle>Products ({filteredProducts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Product</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Type</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Price</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Created</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <div className="font-medium text-gray-900">{product.name}</div>
                            <div className="text-sm text-gray-500 font-mono">{product.identifier}</div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getProductTypeColor(product.type)}`}>
                            {getProductTypeLabel(product.type)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-medium">{formatCurrency(product.price, product.currency)}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {product.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {formatDate(product.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-1">
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4 text-red-500" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 mb-4">
                  {selectedApp === 'all' 
                    ? 'Add your first product to start selling subscriptions and in-app purchases.'
                    : 'No products found for the selected app.'}
                </p>
                <Button onClick={() => setShowAddModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add Product Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
              <form className="space-y-4" onSubmit={(e) => {
                e.preventDefault();
                // Handle form submission
                setShowAddModal(false);
              }}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    App
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select app</option>
                    <option value="1">My iOS App</option>
                    <option value="2">My Android App</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Premium Monthly"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product ID
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="premium_monthly"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Type
                  </label>
                  <select
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Select type</option>
                    <option value="subscription">Subscription</option>
                    <option value="consumable">Consumable</option>
                    <option value="non_consumable">One-time Purchase</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Price
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="9.99"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Currency
                    </label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    Add Product
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}