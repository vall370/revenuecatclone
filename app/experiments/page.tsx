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
import { Experiment } from '@/lib/paywall-types';
import { formatDate, formatPercentage } from '@/lib/utils';
import {
  Plus,
  Play,
  Pause,
  Eye,
  Edit,
  Archive,
  Search,
  Filter,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
  Award,
  AlertTriangle,
  CheckCircle,
  Clock,
  BarChart3,
  TestTube,
  Target,
  Zap
} from 'lucide-react';

// Mock experiments data
const mockExperiments: Experiment[] = [
  {
    id: 'exp-1',
    name: 'Premium vs Pro Pricing Test',
    description: 'Testing different pricing tiers to optimize revenue',
    app_id: '1',
    project_id: 'project-1',
    hypothesis: 'Higher price point with more features will increase overall revenue despite lower conversion rate',
    variants: [
      {
        id: 'var-1',
        name: 'Control - Premium',
        description: 'Current premium offering',
        offering_id: 'premium-standard',
        paywall_id: 'paywall-1',
        traffic_allocation: 50,
        is_control: true,
        analytics: {
          participants: 2500,
          impressions: 3750,
          conversions: 375,
          conversionRate: 10.0,
          revenue: 3750.00,
          arpu: 1.50,
          ltv: 15.00
        }
      },
      {
        id: 'var-2',
        name: 'Variant - Pro',
        description: 'New pro offering with higher price',
        offering_id: 'pro-premium',
        paywall_id: 'paywall-premium',
        traffic_allocation: 50,
        is_control: false,
        analytics: {
          participants: 2500,
          impressions: 3750,
          conversions: 300,
          conversionRate: 8.0,
          revenue: 4500.00,
          arpu: 1.80,
          ltv: 18.00
        }
      }
    ],
    enrollment_criteria: [
      {
        id: 'crit-1',
        type: 'attribute',
        operator: 'greater_than',
        key: 'days_since_install',
        value: 3
      }
    ],
    sample_size: 5000,
    duration_days: 14,
    status: 'running',
    start_date: Math.floor(Date.now() / 1000) - (7 * 24 * 60 * 60),
    confidence_level: 95,
    analytics: {
      total_participants: 5000,
      total_impressions: 7500,
      total_conversions: 675,
      total_revenue: 8250.00,
      average_conversion_rate: 9.0,
      confidence_interval: { lower: 8.2, upper: 9.8 },
      statistical_significance: false,
      days_running: 7,
      estimated_completion_date: Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60)
    },
    created_at: Math.floor(Date.now() / 1000) - (10 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (1 * 60 * 60)
  },
  {
    id: 'exp-2',
    name: 'Trial Length Optimization',
    description: 'Testing 7-day vs 14-day trial periods',
    app_id: '1',
    project_id: 'project-1',
    hypothesis: 'Longer trial period will lead to higher conversion rates',
    variants: [
      {
        id: 'var-3',
        name: 'Control - 7 Day Trial',
        description: 'Standard 7-day trial',
        offering_id: 'trial-7-day',
        traffic_allocation: 50,
        is_control: true,
        analytics: {
          participants: 1800,
          impressions: 2700,
          conversions: 270,
          conversionRate: 15.0,
          revenue: 2700.00,
          arpu: 1.50,
          ltv: 12.00
        }
      },
      {
        id: 'var-4',
        name: 'Variant - 14 Day Trial',
        description: 'Extended 14-day trial',
        offering_id: 'trial-14-day',
        traffic_allocation: 50,
        is_control: false,
        analytics: {
          participants: 1800,
          impressions: 2700,
          conversions: 351,
          conversionRate: 19.5,
          revenue: 3510.00,
          arpu: 1.95,
          ltv: 15.60
        }
      }
    ],
    enrollment_criteria: [
      {
        id: 'crit-2',
        type: 'subscription_status',
        operator: 'equals',
        key: 'status',
        value: 'trial_eligible'
      }
    ],
    sample_size: 3600,
    duration_days: 21,
    status: 'completed',
    start_date: Math.floor(Date.now() / 1000) - (25 * 24 * 60 * 60),
    end_date: Math.floor(Date.now() / 1000) - (4 * 24 * 60 * 60),
    winner_variant_id: 'var-4',
    confidence_level: 95,
    analytics: {
      total_participants: 3600,
      total_impressions: 5400,
      total_conversions: 621,
      total_revenue: 6210.00,
      average_conversion_rate: 17.25,
      confidence_interval: { lower: 15.8, upper: 18.7 },
      statistical_significance: true,
      days_running: 21,
    },
    created_at: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60),
    updated_at: Math.floor(Date.now() / 1000) - (4 * 24 * 60 * 60)
  }
];

export default function ExperimentsPage() {
  const [experiments, setExperiments] = useState<Experiment[]>(mockExperiments);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [appFilter, setAppFilter] = useState<string>('all');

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

  const filteredExperiments = experiments.filter(experiment => {
    const matchesSearch = !searchTerm || 
      experiment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      experiment.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || experiment.status === statusFilter;
    const matchesApp = appFilter === 'all' || experiment.app_id === appFilter;
    
    return matchesSearch && matchesStatus && matchesApp;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return <Play className="h-3 w-3" />;
      case 'completed':
        return <CheckCircle className="h-3 w-3" />;
      case 'paused':
        return <Pause className="h-3 w-3" />;
      case 'draft':
        return <Edit className="h-3 w-3" />;
      case 'archived':
        return <Archive className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const getWinnerVariant = (experiment: Experiment) => {
    if (experiment.winner_variant_id) {
      return experiment.variants.find(v => v.id === experiment.winner_variant_id);
    }
    // Find variant with highest revenue if experiment is running
    return experiment.variants.reduce((winner, variant) => 
      variant.analytics.revenue > winner.analytics.revenue ? variant : winner
    );
  };

  const totalExperiments = experiments.length;
  const runningExperiments = experiments.filter(e => e.status === 'running').length;
  const completedExperiments = experiments.filter(e => e.status === 'completed').length;
  const totalRevenueLift = experiments
    .filter(e => e.status === 'completed')
    .reduce((sum, e) => {
      const winner = getWinnerVariant(e);
      const control = e.variants.find(v => v.is_control);
      if (winner && control && !winner.is_control) {
        return sum + (winner.analytics.revenue - control.analytics.revenue);
      }
      return sum;
    }, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Experiments</h1>
            <p className="text-gray-600">Test different offerings to determine which drives the most revenue</p>
          </div>
          <Button onClick={() => router.push('/experiments/create')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Experiment
          </Button>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Experiments</CardTitle>
              <TestTube className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalExperiments}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Running</CardTitle>
              <Play className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{runningExperiments}</div>
              <p className="text-xs text-muted-foreground">Active experiments</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{completedExperiments}</div>
              <p className="text-xs text-muted-foreground">Finished tests</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Revenue Lift</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalRevenueLift.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">From winning variants</p>
            </CardContent>
          </Card>
        </div>

        {/* Getting Started Guide */}
        {experiments.length === 0 && (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="p-8 text-center">
              <TestTube className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Start Your First Experiment</h3>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Experiments allow you to test different offerings to determine which one will drive the most revenue for your app.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="p-4">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 font-bold">1</div>
                  <h4 className="font-medium mb-2">Choose your Offerings</h4>
                  <p className="text-sm text-gray-600">Decide what you want to test and the customers you want to reach with our flexible enrollment criteria.</p>
                </div>
                <div className="p-4">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 font-bold">2</div>
                  <h4 className="font-medium mb-2">Check your results</h4>
                  <p className="text-sm text-gray-600">Understand how your tests impact your full subscription funnel through pre-built data visualizations.</p>
                </div>
                <div className="p-4">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 font-bold">3</div>
                  <h4 className="font-medium mb-2">Implement the winning variant</h4>
                  <p className="text-sm text-gray-600">Find the perfect price, trial, copy, header image, and layout to maximize revenue.</p>
                </div>
              </div>

              <Button onClick={() => router.push('/experiments/create')}>
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Experiment
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        {experiments.length > 0 && (
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Search experiments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Status</option>
                <option value="running">Running</option>
                <option value="completed">Completed</option>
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
        )}

        {/* Experiments List */}
        {filteredExperiments.length > 0 && (
          <div className="space-y-4">
            {filteredExperiments.map((experiment) => {
              const winnerVariant = getWinnerVariant(experiment);
              const controlVariant = experiment.variants.find(v => v.is_control);
              const hasSignificantResult = experiment.analytics.statistical_significance;
              
              return (
                <Card key={experiment.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle className="text-lg">{experiment.name}</CardTitle>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium gap-1 ${getStatusColor(experiment.status)}`}>
                            {getStatusIcon(experiment.status)}
                            {experiment.status.charAt(0).toUpperCase() + experiment.status.slice(1)}
                          </span>
                          {hasSignificantResult && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              <Award className="h-3 w-3 mr-1" />
                              Significant
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{experiment.description}</p>
                        {experiment.hypothesis && (
                          <p className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                            <strong>Hypothesis:</strong> {experiment.hypothesis}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1 ml-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/experiments/${experiment.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => router.push(`/experiments/${experiment.id}/edit`)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <BarChart3 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      {/* Variants */}
                      <div className="lg:col-span-2">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Variants</h4>
                        <div className="space-y-2">
                          {experiment.variants.map((variant) => {
                            const isWinner = winnerVariant?.id === variant.id;
                            return (
                              <div 
                                key={variant.id} 
                                className={`p-3 rounded-lg border ${
                                  isWinner ? 'border-green-500 bg-green-50' : 
                                  variant.is_control ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-sm">{variant.name}</span>
                                      {variant.is_control && (
                                        <span className="text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">Control</span>
                                      )}
                                      {isWinner && experiment.status === 'completed' && (
                                        <span className="text-xs bg-green-100 text-green-800 px-1.5 py-0.5 rounded">Winner</span>
                                      )}
                                    </div>
                                    <div className="text-xs text-gray-600">{variant.traffic_allocation}% traffic</div>
                                  </div>
                                  <div className="text-right">
                                    <div className="text-sm font-medium">{formatPercentage(variant.analytics.conversionRate / 100)}</div>
                                    <div className="text-xs text-gray-600">${variant.analytics.revenue.toLocaleString()}</div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Analytics */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Performance</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Participants:</span>
                            <span className="font-medium">{experiment.analytics.total_participants.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Conversions:</span>
                            <span className="font-medium">{experiment.analytics.total_conversions.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Avg. Conv. Rate:</span>
                            <span className="font-medium">{formatPercentage(experiment.analytics.average_conversion_rate / 100)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Revenue:</span>
                            <span className="font-medium">${experiment.analytics.total_revenue.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Timeline */}
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Timeline</h4>
                        <div className="space-y-2 text-sm">
                          {experiment.start_date && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Started:</span>
                              <span className="text-xs">{formatDate(new Date(experiment.start_date * 1000).toISOString())}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-gray-600">Days running:</span>
                            <span className="font-medium">{experiment.analytics.days_running}</span>
                          </div>
                          {experiment.duration_days && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Duration:</span>
                              <span className="font-medium">{experiment.duration_days} days</span>
                            </div>
                          )}
                          {experiment.analytics.estimated_completion_date && experiment.status === 'running' && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Est. completion:</span>
                              <span className="text-xs">{formatDate(new Date(experiment.analytics.estimated_completion_date * 1000).toISOString())}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* No Results */}
        {filteredExperiments.length === 0 && experiments.length > 0 && (
          <div className="text-center py-12">
            <Filter className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No experiments found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}