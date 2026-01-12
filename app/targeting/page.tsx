'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth-context';
import { useApps, useProducts } from '@/hooks/use-api';
import { Offering, TargetingRule, TargetingCondition, CustomerSegment } from '@/lib/paywall-types';
import { formatDate } from '@/lib/utils';
import {
  Plus,
  Edit,
  Trash2,
  Target,
  Users,
  Settings,
  AlertTriangle,
  CheckCircle,
  Circle,
  ChevronDown,
  ChevronRight,
  Filter,
  Globe,
  Smartphone,
  Star,
  User,
  Calendar,
  Zap
} from 'lucide-react';

// Mock data
const mockOfferings: Offering[] = [
  {
    id: 'default',
    name: 'Default Offering',
    description: 'Default offering for all customers',
    app_id: '1',
    project_id: 'project-1',
    products: ['premium_monthly', 'premium_yearly'],
    is_default: true,
    created_at: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (1 * 24 * 60 * 60)
  },
  {
    id: 'premium-trial',
    name: 'Premium Trial Offering',
    description: 'Special offering for trial users',
    app_id: '1',
    project_id: 'project-1',
    products: ['premium_yearly'],
    paywall_id: 'paywall-2',
    is_default: false,
    created_at: Math.floor(Date.now() / 1000) - (15 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (2 * 24 * 60 * 60)
  }
];

const mockTargetingRules: TargetingRule[] = [
  {
    id: 'rule-1',
    name: 'New Users from US',
    description: 'Target new users from United States with premium trial',
    offering_id: 'premium-trial',
    conditions: [
      {
        id: 'cond-1',
        type: 'location',
        operator: 'equals',
        key: 'country',
        value: 'US'
      },
      {
        id: 'cond-2',
        type: 'attribute',
        operator: 'less_than',
        key: 'days_since_install',
        value: 7,
        logic: 'and'
      }
    ],
    priority: 1,
    enabled: true,
    created_at: Math.floor(Date.now() / 1000) - (10 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (1 * 24 * 60 * 60)
  },
  {
    id: 'rule-2',
    name: 'High-Value Users',
    description: 'Target users with high engagement',
    offering_id: 'premium-trial',
    conditions: [
      {
        id: 'cond-3',
        type: 'attribute',
        operator: 'greater_than',
        key: 'session_count',
        value: 10
      },
      {
        id: 'cond-4',
        type: 'subscription_status',
        operator: 'equals',
        key: 'status',
        value: 'trial',
        logic: 'and'
      }
    ],
    priority: 2,
    enabled: true,
    created_at: Math.floor(Date.now() / 1000) - (5 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (1 * 24 * 60 * 60)
  }
];

const mockSegments: CustomerSegment[] = [
  {
    id: 'new-users',
    name: 'New Users',
    description: 'Users who installed the app in the last 7 days',
    conditions: [
      {
        id: 'seg-cond-1',
        type: 'attribute',
        operator: 'less_than',
        key: 'days_since_install',
        value: 7
      }
    ],
    customer_count: 1250,
    created_at: Math.floor(Date.now() / 1000) - (20 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000)
  },
  {
    id: 'trial-users',
    name: 'Trial Users',
    description: 'Users currently in trial period',
    conditions: [
      {
        id: 'seg-cond-2',
        type: 'subscription_status',
        operator: 'equals',
        key: 'status',
        value: 'trial'
      }
    ],
    customer_count: 890,
    created_at: Math.floor(Date.now() / 1000) - (15 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (1 * 24 * 60 * 60)
  }
];

export default function TargetingPage() {
  const [activeTab, setActiveTab] = useState<'offerings' | 'rules' | 'segments'>('offerings');
  const [offerings, setOfferings] = useState<Offering[]>(mockOfferings);
  const [targetingRules, setTargetingRules] = useState<TargetingRule[]>(mockTargetingRules);
  const [segments, setSegments] = useState<CustomerSegment[]>(mockSegments);
  const [expandedRules, setExpandedRules] = useState<Set<string>>(new Set());
  const [showCreateModal, setShowCreateModal] = useState<'offering' | 'rule' | 'segment' | null>(null);

  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const router = useRouter();
  const { apps } = useApps(user?.projectId || null);
  const { products } = useProducts(user?.projectId || null, apps?.[0]?.id || null);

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

  const defaultOffering = offerings.find(o => o.is_default);
  const hasTargetingRules = targetingRules.length > 0;

  const toggleRuleExpansion = (ruleId: string) => {
    const newExpanded = new Set(expandedRules);
    if (newExpanded.has(ruleId)) {
      newExpanded.delete(ruleId);
    } else {
      newExpanded.add(ruleId);
    }
    setExpandedRules(newExpanded);
  };

  const getConditionIcon = (type: string) => {
    switch (type) {
      case 'location': return <Globe className="h-4 w-4" />;
      case 'device': return <Smartphone className="h-4 w-4" />;
      case 'attribute': return <User className="h-4 w-4" />;
      case 'subscription_status': return <Star className="h-4 w-4" />;
      case 'app_version': return <Zap className="h-4 w-4" />;
      default: return <Filter className="h-4 w-4" />;
    }
  };

  const renderCondition = (condition: TargetingCondition) => (
    <div key={condition.id} className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-2 rounded">
      {getConditionIcon(condition.type)}
      <span className="font-medium">{condition.key}</span>
      <span className="text-gray-600">{condition.operator.replace('_', ' ')}</span>
      <span className="font-medium">
        {Array.isArray(condition.value) ? condition.value.join(', ') : condition.value}
      </span>
      {condition.logic && (
        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded uppercase">
          {condition.logic}
        </span>
      )}
    </div>
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Targeting</h1>
          <p className="text-gray-600 mt-1">
            Assign offerings to different segments of your customers
          </p>
        </div>

        {/* Warning for no targeting rules */}
        {!hasTargetingRules && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900">No targeting rules configured</h4>
                  <p className="text-sm text-yellow-800 mt-1">
                    Until you add targeting rules, you will only have one default offering assigned to all your customers. 
                    Your default offering is currently <strong>{defaultOffering?.name || 'default'}</strong>, which can be managed in Offerings at any time.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <div className="border-b">
          <div className="flex space-x-8">
            <button
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'offerings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('offerings')}
            >
              <Target className="h-4 w-4 mr-2 inline" />
              Offerings ({offerings.length})
            </button>
            <button
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'rules'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('rules')}
            >
              <Settings className="h-4 w-4 mr-2 inline" />
              Targeting Rules ({targetingRules.length})
            </button>
            <button
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'segments'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('segments')}
            >
              <Users className="h-4 w-4 mr-2 inline" />
              Customer Segments ({segments.length})
            </button>
          </div>
        </div>

        {/* Offerings Tab */}
        {activeTab === 'offerings' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Offerings</h2>
              <Button onClick={() => setShowCreateModal('offering')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Offering
              </Button>
            </div>

            <div className="grid gap-4">
              {offerings.map((offering) => (
                <Card key={offering.id} className={offering.is_default ? 'border-blue-500' : ''}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {offering.name}
                          {offering.is_default && (
                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                              Default
                            </span>
                          )}
                        </CardTitle>
                        <p className="text-sm text-gray-600 mt-1">{offering.description}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!offering.is_default && (
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Products</div>
                        <div className="flex flex-wrap gap-2">
                          {offering.products.map(productId => {
                            const product = products?.find(p => p.id === productId);
                            return (
                              <span key={productId} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                                {product?.display_name || product?.name || productId}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      
                      {offering.paywall_id && (
                        <div>
                          <div className="text-sm font-medium text-gray-700">Associated Paywall</div>
                          <div className="text-sm text-blue-600">{offering.paywall_id}</div>
                        </div>
                      )}

                      <div className="text-xs text-gray-500">
                        Created {formatDate(new Date(offering.created_at * 1000).toISOString())}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Targeting Rules Tab */}
        {activeTab === 'rules' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Targeting Rules</h2>
              <Button onClick={() => router.push('/targeting/create')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Rule
              </Button>
            </div>

            <div className="text-sm text-gray-600 mb-4">
              Rules are evaluated in priority order. The first matching rule determines which offering a customer receives.
            </div>

            <div className="space-y-3">
              {targetingRules.map((rule) => {
                const offering = offerings.find(o => o.id === rule.offering_id);
                const isExpanded = expandedRules.has(rule.id);
                
                return (
                  <Card key={rule.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-medium">
                              #{rule.priority}
                            </span>
                            {rule.enabled ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <Circle className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                          
                          <div className="flex-1">
                            <div className="font-medium">{rule.name}</div>
                            <div className="text-sm text-gray-600">{rule.description}</div>
                            <div className="text-xs text-blue-600 mt-1">
                              → {offering?.name || 'Unknown Offering'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleRuleExpansion(rule.id)}
                          >
                            {isExpanded ? (
                              <ChevronDown className="h-4 w-4" />
                            ) : (
                              <ChevronRight className="h-4 w-4" />
                            )}
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 pt-4 border-t">
                          <div className="space-y-3">
                            <div>
                              <div className="text-sm font-medium text-gray-700 mb-2">Conditions</div>
                              <div className="space-y-2">
                                {rule.conditions.map(renderCondition)}
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                              <div>
                                <span className="font-medium">Created:</span> {formatDate(new Date(rule.created_at * 1000).toISOString())}
                              </div>
                              <div>
                                <span className="font-medium">Updated:</span> {formatDate(new Date(rule.updated_at * 1000).toISOString())}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {targetingRules.length === 0 && (
                <div className="text-center py-12">
                  <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No targeting rules</h3>
                  <p className="text-gray-600 mb-4">
                    Create targeting rules to assign different offerings to specific customer segments.
                  </p>
                  <Button onClick={() => router.push('/targeting/create')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Your First Rule
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Customer Segments Tab */}
        {activeTab === 'segments' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Customer Segments</h2>
              <Button onClick={() => setShowCreateModal('segment')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Segment
              </Button>
            </div>

            <div className="grid gap-4">
              {segments.map((segment) => (
                <Card key={segment.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle>{segment.name}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">{segment.description}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Conditions</div>
                        <div className="space-y-2">
                          {segment.conditions.map(renderCondition)}
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center text-sm">
                        <div className="text-gray-600">
                          <Users className="h-4 w-4 inline mr-1" />
                          {segment.customer_count?.toLocaleString() || 0} customers
                        </div>
                        <div className="text-xs text-gray-500">
                          Updated {formatDate(new Date(segment.updated_at * 1000).toISOString())}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Create Modals would go here - simplified for brevity */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="p-6 border-b">
                <h3 className="text-xl font-semibold">
                  Create New {showCreateModal.charAt(0).toUpperCase() + showCreateModal.slice(1)}
                </h3>
              </div>
              
              <div className="p-6">
                <p className="text-gray-600">
                  {showCreateModal === 'offering' && 'Create a new offering to assign different products to customer segments.'}
                  {showCreateModal === 'rule' && 'Create a targeting rule to automatically assign offerings based on customer attributes.'}
                  {showCreateModal === 'segment' && 'Define a customer segment based on specific conditions and attributes.'}
                </p>
              </div>

              <div className="p-6 border-t flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateModal(null)}>
                  Cancel
                </Button>
                <Button>
                  Create {showCreateModal.charAt(0).toUpperCase() + showCreateModal.slice(1)}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}