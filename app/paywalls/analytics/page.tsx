'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useAuth } from '@/lib/auth-context';
import { useApps } from '@/hooks/use-api';
import { formatDate, formatPercentage } from '@/lib/utils';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  DollarSign,
  BarChart3,
  PieChart,
  Target,
  Clock,
  Smartphone,
  Globe,
  Filter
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
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart as RechartsBarChart,
  Bar
} from 'recharts';

// Mock analytics data
const mockAnalyticsData = {
  overview: {
    totalImpressions: 24500,
    totalConversions: 3675,
    conversionRate: 15.0,
    totalRevenue: 36750.00,
    averageRevenuePerUser: 10.00,
    trends: {
      impressions: 12.5,
      conversions: 8.3,
      conversionRate: -2.1,
      revenue: 15.7
    }
  },
  chartData: {
    conversions: [
      { date: '2024-01-01', impressions: 800, conversions: 120, revenue: 1200 },
      { date: '2024-01-02', impressions: 950, conversions: 142, revenue: 1420 },
      { date: '2024-01-03', impressions: 720, conversions: 108, revenue: 1080 },
      { date: '2024-01-04', impressions: 1100, conversions: 165, revenue: 1650 },
      { date: '2024-01-05', impressions: 980, conversions: 147, revenue: 1470 },
      { date: '2024-01-06', impressions: 1200, conversions: 180, revenue: 1800 },
      { date: '2024-01-07', impressions: 1350, conversions: 202, revenue: 2020 }
    ],
    devices: [
      { name: 'Mobile', value: 65, count: 15925 },
      { name: 'Tablet', value: 25, count: 6125 },
      { name: 'Desktop', value: 10, count: 2450 }
    ],
    countries: [
      { name: 'United States', conversions: 1470, conversionRate: 16.2 },
      { name: 'Canada', conversions: 735, conversionRate: 14.8 },
      { name: 'United Kingdom', conversions: 588, conversionRate: 15.5 },
      { name: 'Germany', conversions: 441, conversionRate: 13.9 },
      { name: 'France', conversions: 294, conversionRate: 12.3 },
      { name: 'Others', conversions: 147, conversionRate: 11.8 }
    ]
  },
  paywallPerformance: [
    {
      id: 'paywall-1',
      name: 'Premium Subscription Paywall',
      impressions: 12500,
      conversions: 1875,
      conversionRate: 15.0,
      revenue: 18750.00
    },
    {
      id: 'paywall-2',
      name: 'Trial Conversion Paywall',
      impressions: 3200,
      conversions: 896,
      conversionRate: 28.0,
      revenue: 8960.00
    },
    {
      id: 'paywall-3',
      name: 'Holiday Promotion',
      impressions: 8500,
      conversions: 765,
      conversionRate: 9.0,
      revenue: 15300.00
    }
  ]
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function PaywallAnalyticsPage() {
  const [timeframe, setTimeframe] = useState('7d');
  const [selectedApp, setSelectedApp] = useState('all');
  const [analyticsData] = useState(mockAnalyticsData);

  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const router = useRouter();
  const { apps } = useApps(user?.projectId || null);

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

  const { overview, chartData, paywallPerformance } = analyticsData;

  const formatTrend = (value: number) => {
    const isPositive = value > 0;
    return (
      <span className={`flex items-center text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
        {Math.abs(value)}%
      </span>
    );
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/paywalls')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Paywalls
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Paywall Analytics</h1>
              <p className="text-gray-600">Track performance and optimize conversions</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Select value={selectedApp} onChange={(e) => setSelectedApp(e.target.value)}>
              <option value="all">All Apps</option>
              {apps?.map(app => (
                <option key={app.id} value={app.id}>{app.name}</option>
              ))}
            </Select>
            <Select value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="1y">Last year</option>
            </Select>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.totalImpressions.toLocaleString()}</div>
              {formatTrend(overview.trends.impressions)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversions</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overview.totalConversions.toLocaleString()}</div>
              {formatTrend(overview.trends.conversions)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercentage(overview.conversionRate / 100)}</div>
              {formatTrend(overview.trends.conversionRate)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${overview.totalRevenue.toLocaleString()}</div>
              {formatTrend(overview.trends.revenue)}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ARPU</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${overview.averageRevenuePerUser}</div>
              <p className="text-xs text-muted-foreground">Avg revenue per user</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Conversion Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Conversion Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData.conversions}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value, name) => [
                      name === 'revenue' ? `$${value}` : value.toLocaleString(),
                      name.charAt(0).toUpperCase() + name.slice(1)
                    ]}
                  />
                  <Area type="monotone" dataKey="conversions" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                  <Area type="monotone" dataKey="impressions" stackId="2" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Device Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Device Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsPieChart>
                  <Pie
                    dataKey="value"
                    data={chartData.devices}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {chartData.devices.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'Percentage']} />
                </RechartsPieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance by Country */}
        <Card>
          <CardHeader>
            <CardTitle>Performance by Country</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsBarChart data={chartData.countries}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    name === 'conversionRate' ? `${value}%` : value.toLocaleString(),
                    name === 'conversionRate' ? 'Conversion Rate' : 'Conversions'
                  ]}
                />
                <Bar dataKey="conversions" fill="#8884d8" />
              </RechartsBarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Paywall Performance Table */}
        <Card>
          <CardHeader>
            <CardTitle>Individual Paywall Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Paywall</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Impressions</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Conversions</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Conversion Rate</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Revenue</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paywallPerformance.map((paywall) => (
                    <tr key={paywall.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <div className="font-medium">{paywall.name}</div>
                      </td>
                      <td className="py-3 px-4">{paywall.impressions.toLocaleString()}</td>
                      <td className="py-3 px-4">{paywall.conversions.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className={`font-medium ${
                          paywall.conversionRate >= 20 ? 'text-green-600' :
                          paywall.conversionRate >= 15 ? 'text-yellow-600' :
                          'text-red-600'
                        }`}>
                          {formatPercentage(paywall.conversionRate / 100)}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-medium">${paywall.revenue.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/paywalls/${paywall.id}/preview`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/paywalls/${paywall.id}/variants`)}
                          >
                            <BarChart3 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Insights & Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle>Insights & Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900">🎯 High Performer</h4>
                <p className="text-sm text-blue-800 mt-1">
                  "Trial Conversion Paywall" has the highest conversion rate at 28.0%. Consider using its design elements in other paywalls.
                </p>
              </div>
              
              <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h4 className="font-medium text-yellow-900">⚠️ Needs Optimization</h4>
                <p className="text-sm text-yellow-800 mt-1">
                  "Holiday Promotion" has a lower conversion rate at 9.0%. Consider A/B testing different messaging or design approaches.
                </p>
              </div>
              
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <h4 className="font-medium text-green-900">📱 Mobile Opportunity</h4>
                <p className="text-sm text-green-800 mt-1">
                  65% of impressions come from mobile devices. Ensure your paywalls are optimized for mobile user experience.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}