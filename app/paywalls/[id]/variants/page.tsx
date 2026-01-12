'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth-context';
import { PaywallVariant, Paywall } from '@/lib/paywall-types';
import { formatDate, formatPercentage } from '@/lib/utils';
import {
  ArrowLeft,
  Plus,
  Eye,
  Edit,
  Copy,
  Trash2,
  Play,
  Pause,
  BarChart3,
  TrendingUp,
  Users,
  DollarSign,
  TestTube,
  AlertTriangle
} from 'lucide-react';

// Mock data for variants
const mockVariants: PaywallVariant[] = [
  {
    id: 'variant-1',
    paywall_id: 'paywall-1',
    name: 'Original',
    description: 'Original paywall design',
    components: [],
    trafficAllocation: 50,
    analytics: {
      impressions: 6250,
      conversions: 937,
      conversionRate: 15.0,
      revenue: 9375.00
    },
    status: 'active',
    created_at: Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60)
  },
  {
    id: 'variant-2',
    paywall_id: 'paywall-1',
    name: 'Bold CTA',
    description: 'Variant with larger, more prominent call-to-action button',
    components: [],
    trafficAllocation: 50,
    analytics: {
      impressions: 6250,
      conversions: 1125,
      conversionRate: 18.0,
      revenue: 11250.00
    },
    status: 'active',
    created_at: Math.floor(Date.now() / 1000) - (25 * 24 * 60 * 60)
  }
];

export default function PaywallVariantsPage() {
  const params = useParams();
  const router = useRouter();
  const paywallId = params.id as string;
  
  const [variants, setVariants] = useState<PaywallVariant[]>(mockVariants);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newVariant, setNewVariant] = useState({
    name: '',
    description: '',
    trafficAllocation: 0
  });

  const { isAuthenticated, isLoading: authLoading } = useAuth();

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

  const totalImpressions = variants.reduce((sum, v) => sum + v.analytics.impressions, 0);
  const totalConversions = variants.reduce((sum, v) => sum + v.analytics.conversions, 0);
  const totalRevenue = variants.reduce((sum, v) => sum + v.analytics.revenue, 0);
  const avgConversionRate = totalImpressions > 0 ? (totalConversions / totalImpressions) * 100 : 0;
  const totalTrafficAllocation = variants.reduce((sum, v) => sum + v.trafficAllocation, 0);

  const createVariant = () => {
    if (!newVariant.name) return;
    
    const variant: PaywallVariant = {
      id: `variant-${Date.now()}`,
      paywall_id: paywallId,
      name: newVariant.name,
      description: newVariant.description,
      components: [],
      trafficAllocation: newVariant.trafficAllocation,
      analytics: {
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        revenue: 0
      },
      status: 'paused',
      created_at: Math.floor(Date.now() / 1000)
    };

    setVariants([...variants, variant]);
    setNewVariant({ name: '', description: '', trafficAllocation: 0 });
    setShowCreateModal(false);
  };

  const deleteVariant = (variantId: string) => {
    if (variants.length <= 1) {
      alert('Cannot delete the last variant');
      return;
    }
    setVariants(variants.filter(v => v.id !== variantId));
  };

  const updateTrafficAllocation = (variantId: string, allocation: number) => {
    setVariants(variants.map(v => 
      v.id === variantId ? { ...v, trafficAllocation: allocation } : v
    ));
  };

  const toggleVariantStatus = (variantId: string) => {
    setVariants(variants.map(v => 
      v.id === variantId ? { 
        ...v, 
        status: v.status === 'active' ? 'paused' : 'active' 
      } : v
    ));
  };

  const getWinnerVariant = () => {
    return variants.reduce((winner, variant) => 
      variant.analytics.conversionRate > winner.analytics.conversionRate ? variant : winner
    );
  };

  const winner = getWinnerVariant();

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push(`/paywalls/${paywallId}/preview`)}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Paywall
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">A/B Test Variants</h1>
              <p className="text-gray-600">Test different versions to optimize conversions</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push(`/paywalls/${paywallId}/analytics`)}>
              <BarChart3 className="h-4 w-4 mr-2" />
              View Analytics
            </Button>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Variant
            </Button>
          </div>
        </div>

        {/* Test Status */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5" />
              Test Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <div className="text-sm text-gray-600">Total Impressions</div>
                <div className="text-2xl font-bold">{totalImpressions.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Total Conversions</div>
                <div className="text-2xl font-bold">{totalConversions.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Average Conversion Rate</div>
                <div className="text-2xl font-bold">{formatPercentage(avgConversionRate / 100)}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600">Total Revenue</div>
                <div className="text-2xl font-bold">${totalRevenue.toLocaleString()}</div>
              </div>
            </div>

            {totalTrafficAllocation !== 100 && (
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm text-yellow-800">
                  Traffic allocation adds up to {totalTrafficAllocation}%. It should equal 100% for optimal testing.
                </span>
              </div>
            )}

            {winner && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm text-green-800">
                  <strong>Current Leader:</strong> "{winner.name}" with {formatPercentage(winner.analytics.conversionRate / 100)} conversion rate
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Variants List */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {variants.map((variant) => (
            <Card key={variant.id} className={variant.id === winner.id ? 'ring-2 ring-green-500' : ''}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {variant.name}
                      {variant.id === winner.id && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                          Leading
                        </span>
                      )}
                    </CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{variant.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push(`/paywalls/${paywallId}/variants/${variant.id}/preview`)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push(`/paywalls/${paywallId}/variants/${variant.id}/edit`)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Copy className="h-4 w-4" />
                    </Button>
                    {variants.length > 1 && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => deleteVariant(variant.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Traffic Allocation */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <Label htmlFor={`traffic-${variant.id}`}>Traffic Allocation</Label>
                    <span className="text-sm font-medium">{variant.trafficAllocation}%</span>
                  </div>
                  <input
                    id={`traffic-${variant.id}`}
                    type="range"
                    min="0"
                    max="100"
                    value={variant.trafficAllocation}
                    onChange={(e) => updateTrafficAllocation(variant.id, parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>

                {/* Analytics */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-gray-600">Impressions</div>
                    <div className="font-medium">{variant.analytics.impressions.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Conversions</div>
                    <div className="font-medium">{variant.analytics.conversions.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Conversion Rate</div>
                    <div className="font-medium">{formatPercentage(variant.analytics.conversionRate / 100)}</div>
                  </div>
                  <div>
                    <div className="text-gray-600">Revenue</div>
                    <div className="font-medium">${variant.analytics.revenue.toLocaleString()}</div>
                  </div>
                </div>

                {/* Status & Actions */}
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    variant.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {variant.status.charAt(0).toUpperCase() + variant.status.slice(1)}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleVariantStatus(variant.id)}
                  >
                    {variant.status === 'active' ? (
                      <>
                        <Pause className="h-3 w-3 mr-1" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 mr-1" />
                        Activate
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Create Variant Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-md">
              <div className="p-6 border-b">
                <h3 className="text-xl font-semibold">Create New Variant</h3>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <Label htmlFor="variant-name">Variant Name</Label>
                  <Input
                    id="variant-name"
                    value={newVariant.name}
                    onChange={(e) => setNewVariant({ ...newVariant, name: e.target.value })}
                    placeholder="e.g. Bold CTA, Green Theme, Pricing Focus"
                  />
                </div>
                
                <div>
                  <Label htmlFor="variant-description">Description</Label>
                  <Input
                    id="variant-description"
                    value={newVariant.description}
                    onChange={(e) => setNewVariant({ ...newVariant, description: e.target.value })}
                    placeholder="What's different about this variant?"
                  />
                </div>

                <div>
                  <Label htmlFor="variant-traffic">Traffic Allocation (%)</Label>
                  <Input
                    id="variant-traffic"
                    type="number"
                    min="0"
                    max="100"
                    value={newVariant.trafficAllocation}
                    onChange={(e) => setNewVariant({ ...newVariant, trafficAllocation: parseInt(e.target.value) || 0 })}
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="p-6 border-t flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button onClick={createVariant} disabled={!newVariant.name}>
                  Create Variant
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}