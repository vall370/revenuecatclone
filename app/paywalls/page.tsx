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
import { Paywall, PAYWALL_TEMPLATES } from '@/lib/paywall-types';
import { formatDate, formatPercentage } from '@/lib/utils';
import {
  Plus,
  Eye,
  Edit,
  Copy,
  MoreHorizontal,
  Search,
  Filter,
  BarChart3,
  Users,
  DollarSign,
  TrendingUp,
  Target,
  TestTube,
  Play,
  Pause,
  Archive,
  Smartphone,
  Tablet,
  Monitor
} from 'lucide-react';

// Mock paywall data
const mockPaywalls: Paywall[] = [
  {
    id: 'paywall-1',
    name: 'Premium Subscription Paywall',
    description: 'Main paywall for premium features',
    app_id: '1',
    project_id: 'project-1',
    template_id: 'feature-rich',
    components: [],
    products: ['premium_monthly', 'premium_yearly'],
    targeting: {
      platforms: ['ios', 'android'],
      countries: ['US', 'CA', 'GB']
    },
    settings: {
      closeButton: true,
      backgroundDismiss: false,
      frequency: 'session'
    },
    analytics: {
      impressions: 12500,
      conversions: 1875,
      conversionRate: 15.0,
      revenue: 18750.00
    },
    status: 'active',
    created_at: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (2 * 24 * 60 * 60),
    published_at: Math.floor(Date.now() / 1000) - (25 * 24 * 60 * 60)
  },
  {
    id: 'paywall-2',
    name: 'Trial Conversion Paywall',
    description: 'Focused on trial to paid conversion',
    app_id: '1',
    project_id: 'project-1',
    template_id: 'minimal-subscription',
    components: [],
    products: ['premium_yearly'],
    targeting: {
      platforms: ['ios'],
      userSegments: ['trial_users']
    },
    settings: {
      closeButton: true,
      backgroundDismiss: true,
      frequency: 'daily'
    },
    analytics: {
      impressions: 3200,
      conversions: 896,
      conversionRate: 28.0,
      revenue: 8960.00
    },
    status: 'active',
    created_at: Math.floor(Date.now() / 1000) - (15 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (1 * 24 * 60 * 60),
    published_at: Math.floor(Date.now() / 1000) - (10 * 24 * 60 * 60)
  },
  {
    id: 'paywall-3',
    name: 'Holiday Promotion',
    description: 'Special holiday discount paywall',
    app_id: '2',
    project_id: 'project-1',
    template_id: 'promotional',
    components: [],
    products: ['pro_monthly'],
    targeting: {
      platforms: ['android']
    },
    settings: {
      closeButton: false,
      backgroundDismiss: false,
      frequency: 'once'
    },
    analytics: {
      impressions: 8500,
      conversions: 765,
      conversionRate: 9.0,
      revenue: 15300.00
    },
    status: 'paused',
    created_at: Math.floor(Date.now() / 1000) - (45 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (5 * 24 * 60 * 60),
    published_at: Math.floor(Date.now() / 1000) - (40 * 24 * 60 * 60)
  }
];

export default function PaywallsPage() {
  const [paywalls, setPaywalls] = useState<Paywall[]>(mockPaywalls);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [appFilter, setAppFilter] = useState<string>('all');
  const [showTemplateModal, setShowTemplateModal] = useState(false);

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

  const filteredPaywalls = paywalls.filter(paywall => {
    const matchesSearch = !searchTerm || 
      paywall.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      paywall.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || paywall.status === statusFilter;
    const matchesApp = appFilter === 'all' || paywall.app_id === appFilter;
    
    return matchesSearch && matchesStatus && matchesApp;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'archived':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalImpressions = paywalls.reduce((sum, p) => sum + p.analytics.impressions, 0);
  const totalConversions = paywalls.reduce((sum, p) => sum + p.analytics.conversions, 0);
  const totalRevenue = paywalls.reduce((sum, p) => sum + p.analytics.revenue, 0);
  const avgConversionRate = totalImpressions > 0 ? (totalConversions / totalImpressions) * 100 : 0;

  const handleCreatePaywall = (templateId?: string) => {
    if (templateId) {
      router.push(`/paywalls/builder?template=${templateId}`);
    } else {
      router.push('/paywalls/builder');
    }
    setShowTemplateModal(false);
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Paywalls</h1>
            <p className="text-gray-600">Design and manage your in-app paywalls</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push('/targeting')}>
              <Target className="h-4 w-4 mr-2" />
              Targeting
            </Button>
            <Button variant="outline" onClick={() => router.push('/experiments')}>
              <TestTube className="h-4 w-4 mr-2" />
              Experiments
            </Button>
            <Button variant="outline" onClick={() => router.push('/paywalls/analytics')}>
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
            <Button onClick={() => setShowTemplateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Paywall
            </Button>
          </div>
        </div>

        {/* Analytics Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Impressions</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalImpressions.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Across all paywalls</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversions</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalConversions.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Total purchases</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatPercentage(avgConversionRate / 100)}</div>
              <p className="text-xs text-muted-foreground">Average across paywalls</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">From paywall conversions</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search paywalls..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </Select>
            <Select value={appFilter} onChange={(e) => setAppFilter(e.target.value)}>
              <option value="all">All Apps</option>
              {apps?.map(app => (
                <option key={app.id} value={app.id}>{app.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {/* Paywalls Table */}
        <Card>
          <CardHeader>
            <CardTitle>Paywalls ({filteredPaywalls.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredPaywalls.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Paywall</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">App</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Conversion Rate</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Revenue</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Last Updated</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPaywalls.map((paywall) => {
                      const app = apps?.find(a => a.id === paywall.app_id);
                      return (
                        <tr key={paywall.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium text-gray-900">{paywall.name}</div>
                              <div className="text-sm text-gray-500">{paywall.description}</div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Smartphone className="h-4 w-4 text-gray-400" />
                              <span className="text-sm">{app?.name || 'Unknown App'}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(paywall.status)}`}>
                              {paywall.status.charAt(0).toUpperCase() + paywall.status.slice(1)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div>
                              <div className="font-medium">{formatPercentage(paywall.analytics.conversionRate / 100)}</div>
                              <div className="text-xs text-gray-500">
                                {paywall.analytics.conversions}/{paywall.analytics.impressions}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium">${paywall.analytics.revenue.toLocaleString()}</span>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">
                            {formatDate(new Date(paywall.updated_at * 1000).toISOString())}
                          </td>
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
                                onClick={() => router.push(`/paywalls/${paywall.id}/edit`)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm">
                                <Copy className="h-4 w-4" />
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
                <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No paywalls found</h3>
                <p className="text-gray-600 mb-4">
                  {searchTerm || statusFilter !== 'all' || appFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria.'
                    : 'Create your first paywall to start converting users.'}
                </p>
                <Button onClick={() => setShowTemplateModal(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Paywall
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Template Selection Modal */}
        {showTemplateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xl font-semibold">Choose a Template</h3>
                    <p className="text-gray-600 mt-1">Start with a pre-built template or create from scratch</p>
                  </div>
                  <Button variant="outline" onClick={() => setShowTemplateModal(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Blank Template */}
                  <Card 
                    className="cursor-pointer hover:shadow-lg transition-shadow border-2 border-dashed border-gray-300"
                    onClick={() => handleCreatePaywall()}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Plus className="h-8 w-8 text-gray-400" />
                      </div>
                      <h4 className="font-medium mb-2">Start from Scratch</h4>
                      <p className="text-sm text-gray-600">Build a completely custom paywall</p>
                    </CardContent>
                  </Card>

                  {/* Template Cards */}
                  {PAYWALL_TEMPLATES.map((template) => (
                    <Card 
                      key={template.id}
                      className="cursor-pointer hover:shadow-lg transition-shadow"
                      onClick={() => handleCreatePaywall(template.id)}
                    >
                      <CardContent className="p-0">
                        <div className="w-full h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-t-lg flex items-center justify-center">
                          <Smartphone className="h-12 w-12 text-blue-600" />
                        </div>
                        <div className="p-4">
                          <h4 className="font-medium mb-1">{template.name}</h4>
                          <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            template.category === 'minimal' ? 'bg-blue-100 text-blue-800' :
                            template.category === 'feature-rich' ? 'bg-green-100 text-green-800' :
                            template.category === 'promotional' ? 'bg-red-100 text-red-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {template.category}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}