'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { Experiment } from '@/lib/paywall-types';
import { formatDate, formatPercentage } from '@/lib/utils';
import {
  ArrowLeft,
  Play,
  Pause,
  Edit,
  Archive,
  Award,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Target,
  Calendar,
  CheckCircle,
  AlertTriangle,
  BarChart3,
  Eye,
  Download,
  Crown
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
  BarChart as RechartsBarChart,
  Bar
} from 'recharts';

// Mock experiment data
const mockExperiment: Experiment = {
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
      description: 'Current premium offering at $9.99/month',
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
      description: 'New pro offering at $14.99/month with premium features',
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
};

// Mock time series data
const mockTimeSeriesData = [
  { date: '2024-01-01', control_conversions: 45, variant_conversions: 38, control_revenue: 450, variant_revenue: 570 },
  { date: '2024-01-02', control_conversions: 52, variant_conversions: 41, control_revenue: 520, variant_revenue: 615 },
  { date: '2024-01-03', control_conversions: 48, variant_conversions: 39, control_revenue: 480, variant_revenue: 585 },
  { date: '2024-01-04', control_conversions: 55, variant_conversions: 44, control_revenue: 550, variant_revenue: 660 },
  { date: '2024-01-05', control_conversions: 51, variant_conversions: 42, control_revenue: 510, variant_revenue: 630 },
  { date: '2024-01-06', control_conversions: 58, variant_conversions: 47, control_revenue: 580, variant_revenue: 705 },
  { date: '2024-01-07', control_conversions: 66, variant_conversions: 49, control_revenue: 660, variant_revenue: 735 }
];

export default function ExperimentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const experimentId = params.id as string;
  
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'results' | 'timeline' | 'settings'>('overview');

  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    // In real app, fetch experiment data from API
    setExperiment(mockExperiment);
  }, [experimentId]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated || !experiment) {
    return null;
  }

  const winnerVariant = experiment.winner_variant_id 
    ? experiment.variants.find(v => v.id === experiment.winner_variant_id)
    : experiment.variants.reduce((winner, variant) => 
        variant.analytics.revenue > winner.analytics.revenue ? variant : winner
      );

  const controlVariant = experiment.variants.find(v => v.is_control);
  const hasSignificantResult = experiment.analytics.statistical_significance;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateLift = (variant: any, control: any, metric: 'conversionRate' | 'revenue' | 'arpu') => {
    if (!control) return 0;
    const controlValue = control.analytics[metric];
    const variantValue = variant.analytics[metric];
    return controlValue > 0 ? ((variantValue - controlValue) / controlValue) * 100 : 0;
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/experiments')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Experiments
            </Button>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold text-gray-900">{experiment.name}</h1>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(experiment.status)}`}>
                  {experiment.status.charAt(0).toUpperCase() + experiment.status.slice(1)}
                </span>
                {hasSignificantResult && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <Award className="h-3 w-3 mr-1" />
                    Significant
                  </span>
                )}
              </div>
              <p className="text-gray-600">{experiment.description}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {experiment.status === 'running' && (
              <Button variant="outline">
                <Pause className="h-4 w-4 mr-2" />
                Pause
              </Button>
            )}
            {experiment.status === 'paused' && (
              <Button variant="outline">
                <Play className="h-4 w-4 mr-2" />
                Resume
              </Button>
            )}
            <Button variant="outline" onClick={() => router.push(`/experiments/${experiment.id}/edit`)}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Status Alert */}
        {experiment.status === 'completed' && winnerVariant && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <Crown className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-green-900">Experiment Complete - Winner Identified!</h4>
                  <p className="text-sm text-green-800 mt-1">
                    <strong>"{winnerVariant.name}"</strong> generated 
                    {controlVariant && ` ${formatPercentage(calculateLift(winnerVariant, controlVariant, 'revenue') / 100)} more revenue`} 
                    than the control. Consider implementing this variant as your new default.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!hasSignificantResult && experiment.status === 'running' && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900">Results Not Yet Significant</h4>
                  <p className="text-sm text-yellow-800 mt-1">
                    The experiment has been running for {experiment.analytics.days_running} days. 
                    Continue running for more reliable results. Estimated completion: {experiment.analytics.estimated_completion_date 
                      ? formatDate(new Date(experiment.analytics.estimated_completion_date * 1000).toISOString())
                      : 'TBD'}.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <div className="border-b">
          <div className="flex space-x-8">
            {[
              { key: 'overview', label: 'Overview', icon: Eye },
              { key: 'results', label: 'Results', icon: BarChart3 },
              { key: 'timeline', label: 'Timeline', icon: Calendar },
              { key: 'settings', label: 'Settings', icon: Target }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                  activeTab === key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab(key as any)}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Participants</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{experiment.analytics.total_participants.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    of {experiment.sample_size?.toLocaleString()} target
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversions</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{experiment.analytics.total_conversions.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    {formatPercentage(experiment.analytics.average_conversion_rate / 100)} average rate
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${experiment.analytics.total_revenue.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Total generated</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Days Running</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{experiment.analytics.days_running}</div>
                  <p className="text-xs text-muted-foreground">
                    of {experiment.duration_days} planned
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Variants Comparison */}
            <Card>
              <CardHeader>
                <CardTitle>Variant Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {experiment.variants.map((variant) => {
                    const isWinner = winnerVariant?.id === variant.id;
                    const conversionLift = controlVariant ? calculateLift(variant, controlVariant, 'conversionRate') : 0;
                    const revenueLift = controlVariant ? calculateLift(variant, controlVariant, 'revenue') : 0;
                    
                    return (
                      <div 
                        key={variant.id} 
                        className={`p-4 rounded-lg border ${
                          isWinner ? 'border-green-500 bg-green-50' : 
                          variant.is_control ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{variant.name}</h4>
                              {variant.is_control && (
                                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Control</span>
                              )}
                              {isWinner && experiment.status === 'completed' && (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded flex items-center gap-1">
                                  <Crown className="h-3 w-3" />
                                  Winner
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">{variant.description}</p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-600">{variant.traffic_allocation}% traffic</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                          <div>
                            <div className="text-gray-600">Participants</div>
                            <div className="font-medium">{variant.analytics.participants.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Conversions</div>
                            <div className="font-medium">{variant.analytics.conversions.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-gray-600">Conv. Rate</div>
                            <div className="font-medium">{formatPercentage(variant.analytics.conversionRate / 100)}</div>
                            {!variant.is_control && conversionLift !== 0 && (
                              <div className={`text-xs flex items-center ${conversionLift > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {conversionLift > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                                {Math.abs(conversionLift).toFixed(1)}%
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="text-gray-600">Revenue</div>
                            <div className="font-medium">${variant.analytics.revenue.toLocaleString()}</div>
                            {!variant.is_control && revenueLift !== 0 && (
                              <div className={`text-xs flex items-center ${revenueLift > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {revenueLift > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                                {Math.abs(revenueLift).toFixed(1)}%
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="text-gray-600">ARPU</div>
                            <div className="font-medium">${variant.analytics.arpu.toFixed(2)}</div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Hypothesis */}
            {experiment.hypothesis && (
              <Card>
                <CardHeader>
                  <CardTitle>Hypothesis</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{experiment.hypothesis}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === 'results' && (
          <div className="space-y-6">
            {/* Time Series Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Conversions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mockTimeSeriesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value, name) => [
                          value,
                          name === 'control_conversions' ? 'Control' : 'Variant'
                        ]}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="control_conversions" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        name="control_conversions"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="variant_conversions" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        name="variant_conversions"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Daily Revenue</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={mockTimeSeriesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="date" 
                        tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis />
                      <Tooltip 
                        labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        formatter={(value, name) => [
                          `$${value}`,
                          name === 'control_revenue' ? 'Control' : 'Variant'
                        ]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="control_revenue" 
                        stackId="1" 
                        stroke="#3B82F6" 
                        fill="#3B82F6" 
                        fillOpacity={0.3}
                        name="control_revenue"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="variant_revenue" 
                        stackId="2" 
                        stroke="#10B981" 
                        fill="#10B981" 
                        fillOpacity={0.3}
                        name="variant_revenue"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Statistical Significance */}
            <Card>
              <CardHeader>
                <CardTitle>Statistical Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="text-sm text-gray-600">Confidence Level</div>
                    <div className="text-2xl font-bold">{experiment.confidence_level}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Confidence Interval</div>
                    <div className="text-lg font-medium">
                      {experiment.analytics.confidence_interval?.lower.toFixed(1)}% - {experiment.analytics.confidence_interval?.upper.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Statistical Significance</div>
                    <div className={`text-lg font-medium flex items-center gap-2 ${
                      hasSignificantResult ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {hasSignificantResult ? <CheckCircle className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
                      {hasSignificantResult ? 'Significant' : 'Not Yet Significant'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Experiment Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Basic Settings</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Sample Size:</span>
                      <div className="font-medium">{experiment.sample_size?.toLocaleString()}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration:</span>
                      <div className="font-medium">{experiment.duration_days} days</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Started:</span>
                      <div className="font-medium">
                        {experiment.start_date ? formatDate(new Date(experiment.start_date * 1000).toISOString()) : 'Not started'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Confidence Level:</span>
                      <div className="font-medium">{experiment.confidence_level}%</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Enrollment Criteria</h4>
                  <div className="space-y-2">
                    {experiment.enrollment_criteria.map((criteria) => (
                      <div key={criteria.id} className="text-sm bg-gray-50 px-3 py-2 rounded">
                        {criteria.key} {criteria.operator.replace('_', ' ')} {criteria.value}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Variants</h4>
                  <div className="space-y-2">
                    {experiment.variants.map((variant) => (
                      <div key={variant.id} className="text-sm bg-gray-50 px-3 py-2 rounded flex justify-between">
                        <span>{variant.name} {variant.is_control && '(Control)'}</span>
                        <span>{variant.traffic_allocation}% traffic</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}