'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { useProducts } from '@/hooks/use-api';
import { Paywall, PAYWALL_TEMPLATES } from '@/lib/paywall-types';
import { formatDate } from '@/lib/utils';
import {
  ArrowLeft,
  Edit,
  Play,
  Pause,
  Copy,
  Share,
  Download,
  Smartphone,
  Tablet,
  Monitor,
  Eye,
  BarChart3,
  Settings,
  ExternalLink
} from 'lucide-react';

// Mock paywall data (in real app, this would come from API)
const mockPaywall: Paywall = {
  id: 'paywall-1',
  name: 'Premium Subscription Paywall',
  description: 'Main paywall for premium features',
  app_id: '1',
  project_id: 'project-1',
  template_id: 'feature-rich',
  components: [
    {
      id: 'header-1',
      type: 'header',
      data: {
        title: 'Unlock Premium Features',
        subtitle: 'Get unlimited access to all premium features and boost your productivity'
      },
      style: {
        textColor: '#1a1a1a',
        fontSize: '28px',
        fontWeight: 'bold',
        alignment: 'center',
        padding: '32px'
      },
      order: 1
    },
    {
      id: 'features-1',
      type: 'feature-list',
      data: {
        title: 'What you get with Premium:',
        features: [
          {
            id: 'f1',
            icon: '✨',
            title: 'Advanced Analytics',
            description: 'Deep insights into your data and performance metrics'
          },
          {
            id: 'f2',
            icon: '🚀',
            title: 'Priority Support',
            description: 'Get help when you need it with our premium support team'
          },
          {
            id: 'f3',
            icon: '🔒',
            title: 'Enhanced Security',
            description: 'Advanced security features to keep your data safe'
          },
          {
            id: 'f4',
            icon: '📊',
            title: 'Custom Reports',
            description: 'Generate detailed reports tailored to your needs'
          }
        ],
        layout: 'list'
      },
      style: {
        padding: '24px'
      },
      order: 2
    },
    {
      id: 'pricing-1',
      type: 'pricing-cards',
      data: {
        title: 'Choose your plan:',
        options: [
          { product_id: 'premium_monthly', highlighted: false },
          { product_id: 'premium_yearly', highlighted: true, badge: 'Best Value' }
        ],
        layout: 'vertical',
        showPrices: true,
        showTrialInfo: true
      },
      style: {
        padding: '24px'
      },
      order: 3
    },
    {
      id: 'cta-1',
      type: 'cta-button',
      data: {
        text: 'Start Your Free Trial',
        secondaryText: '7 days free, then $9.99/month. Cancel anytime.',
        action: 'trial'
      },
      style: {
        backgroundColor: '#007AFF',
        textColor: '#FFFFFF',
        fontSize: '18px',
        fontWeight: 'bold',
        padding: '16px 32px',
        borderRadius: '12px',
        alignment: 'center'
      },
      order: 4
    }
  ],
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
};

export default function PaywallPreviewPage() {
  const params = useParams();
  const router = useRouter();
  const paywallId = params.id as string;
  
  const [paywall, setPaywall] = useState<Paywall | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [activeTab, setActiveTab] = useState<'preview' | 'analytics' | 'settings'>('preview');
  
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { products } = useProducts(user?.projectId || null, paywall?.app_id || null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    // In real app, fetch paywall data from API
    setPaywall(mockPaywall);
  }, [paywallId]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated || !paywall) {
    return null;
  }

  const renderComponent = (component: any) => {
    return (
      <div
        key={component.id}
        style={{
          backgroundColor: component.style.backgroundColor,
          color: component.style.textColor,
          fontSize: component.style.fontSize,
          fontWeight: component.style.fontWeight,
          padding: component.style.padding,
          borderRadius: component.style.borderRadius,
          textAlign: component.style.alignment
        }}
      >
        {renderComponentContent(component)}
      </div>
    );
  };

  const renderComponentContent = (component: any) => {
    switch (component.type) {
      case 'header':
        return (
          <div>
            <h1 className="text-3xl font-bold mb-2">{component.data.title}</h1>
            {component.data.subtitle && (
              <p className="opacity-80">{component.data.subtitle}</p>
            )}
          </div>
        );
      
      case 'feature-list':
        return (
          <div>
            {component.data.title && (
              <h3 className="text-xl font-semibold mb-6">{component.data.title}</h3>
            )}
            <div className="space-y-4">
              {component.data.features?.map((feature: any) => (
                <div key={feature.id} className="flex items-start gap-4">
                  <span className="text-2xl">{feature.icon}</span>
                  <div>
                    <h4 className="font-semibold text-lg">{feature.title}</h4>
                    <p className="opacity-75 mt-1">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'pricing-cards':
        return (
          <div>
            {component.data.title && (
              <h3 className="text-xl font-semibold mb-6">{component.data.title}</h3>
            )}
            <div className="space-y-4">
              {paywall?.products?.map((productId, index) => {
                const product = products?.find(p => p.id === productId);
                const option = component.data.options?.find((opt: any) => opt.product_id === productId);
                const isHighlighted = option?.highlighted;
                const badge = option?.badge;
                
                return (
                  <div 
                    key={productId} 
                    className={`border rounded-lg p-6 relative ${
                      isHighlighted ? 'border-2 border-blue-500 bg-blue-50' : 'border'
                    }`}
                  >
                    {badge && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                          {badge}
                        </span>
                      </div>
                    )}
                    <h4 className="font-bold text-lg text-gray-900">
                      {product?.display_name || product?.name || productId}
                    </h4>
                    <div className="mt-2">
                      <span className="text-3xl font-bold text-gray-900">
                        {product?.price_string || '$9.99'}
                      </span>
                      {product?.period && (
                        <span className="text-gray-600">/{product.period}</span>
                      )}
                    </div>
                    {product?.intro_price && (
                      <p className="text-sm text-gray-600 mt-1">Special intro price: {product.intro_price}</p>
                    )}
                    {product?.trial_period_days && (
                      <div className="mt-4">
                        <div className="text-sm text-green-600 font-medium">
                          ✓ {product.trial_period_days}-day free trial
                        </div>
                      </div>
                    )}
                  </div>
                );
              }) || (
                // Fallback to mock data if no products
                <>
                  <div className="border-2 border-blue-500 rounded-lg p-6 bg-blue-50 relative">
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm font-medium">
                        Best Value
                      </span>
                    </div>
                    <h4 className="font-bold text-lg text-gray-900">Premium Yearly</h4>
                    <div className="mt-2">
                      <span className="text-3xl font-bold text-gray-900">$99.99</span>
                      <span className="text-gray-600">/year</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Save 17% compared to monthly</p>
                    <div className="mt-4">
                      <div className="text-sm text-green-600 font-medium">✓ 7-day free trial</div>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg p-6">
                    <h4 className="font-semibold text-lg text-gray-900">Premium Monthly</h4>
                    <div className="mt-2">
                      <span className="text-3xl font-bold text-gray-900">$9.99</span>
                      <span className="text-gray-600">/month</span>
                    </div>
                    <div className="mt-4">
                      <div className="text-sm text-green-600 font-medium">✓ 7-day free trial</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        );

      case 'cta-button':
        return (
          <div>
            <button 
              className="w-full py-4 px-8 rounded-xl font-bold text-lg"
              style={{
                backgroundColor: component.style.backgroundColor,
                color: component.style.textColor
              }}
            >
              {component.data.text}
            </button>
            {component.data.secondaryText && (
              <p className="mt-3 text-sm opacity-75 text-center">{component.data.secondaryText}</p>
            )}
          </div>
        );

      default:
        return <div>Unknown component type: {component.type}</div>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
              <h1 className="text-3xl font-bold text-gray-900">{paywall.name}</h1>
              <div className="flex items-center gap-4 mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(paywall.status)}`}>
                  {paywall.status.charAt(0).toUpperCase() + paywall.status.slice(1)}
                </span>
                <span className="text-sm text-gray-600">
                  Last updated {formatDate(new Date(paywall.updated_at * 1000).toISOString())}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => router.push(`/paywalls/${paywall.id}/variants`)}
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              A/B Test
            </Button>
            <Button
              variant="outline"
              onClick={() => router.push(`/paywalls/${paywall.id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button variant="outline">
              <Copy className="h-4 w-4 mr-2" />
              Duplicate
            </Button>
            <Button variant="outline">
              <Share className="h-4 w-4 mr-2" />
              Share
            </Button>
            <Button
              onClick={() => {
                const config = {
                  paywall_id: paywall.id,
                  name: paywall.name,
                  description: paywall.description,
                  components: paywall.components,
                  products: paywall.products,
                  targeting: paywall.targeting,
                  settings: paywall.settings,
                  template_id: paywall.template_id,
                  export_timestamp: new Date().toISOString(),
                  sdk_version: "1.0.0"
                };
                
                const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `paywall-${paywall.id}-config.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
              }}
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b">
          <div className="flex space-x-8">
            <button
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'preview'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('preview')}
            >
              <Eye className="h-4 w-4 mr-2 inline" />
              Preview
            </button>
            <button
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'analytics'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('analytics')}
            >
              <BarChart3 className="h-4 w-4 mr-2 inline" />
              Analytics
            </button>
            <button
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('settings')}
            >
              <Settings className="h-4 w-4 mr-2 inline" />
              Settings
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'preview' && (
          <div className="flex gap-6">
            {/* Device Controls */}
            <div className="w-80">
              <Card>
                <CardHeader>
                  <CardTitle>Preview Options</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Device</label>
                    <div className="flex border rounded-lg">
                      <Button
                        variant={previewDevice === 'mobile' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setPreviewDevice('mobile')}
                        className="flex-1"
                      >
                        <Smartphone className="h-4 w-4 mr-2" />
                        Mobile
                      </Button>
                      <Button
                        variant={previewDevice === 'tablet' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setPreviewDevice('tablet')}
                        className="flex-1"
                      >
                        <Tablet className="h-4 w-4 mr-2" />
                        Tablet
                      </Button>
                      <Button
                        variant={previewDevice === 'desktop' ? 'default' : 'ghost'}
                        size="sm"
                        onClick={() => setPreviewDevice('desktop')}
                        className="flex-1"
                      >
                        <Monitor className="h-4 w-4 mr-2" />
                        Desktop
                      </Button>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">Test Actions</h4>
                    <div className="space-y-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => window.open(`/paywalls/${paywall.id}/preview?fullscreen=true`, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open in New Tab
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          const testLink = `${window.location.origin}/paywalls/${paywall.id}/test`;
                          navigator.clipboard.writeText(testLink);
                          alert('Test link copied to clipboard!');
                        }}
                      >
                        Generate Test Link
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full"
                        onClick={() => {
                          const shareData = {
                            title: `Paywall Preview: ${paywall.name}`,
                            text: `Check out this paywall preview for ${paywall.name}`,
                            url: `${window.location.origin}/paywalls/${paywall.id}/preview`
                          };
                          if (navigator.share) {
                            navigator.share(shareData);
                          } else {
                            navigator.clipboard.writeText(shareData.url);
                            alert('Preview link copied to clipboard!');
                          }
                        }}
                      >
                        Share Preview
                      </Button>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-3">Preview Settings</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Show Debug Info</span>
                        <input type="checkbox" className="rounded" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Simulate Loading</span>
                        <input type="checkbox" className="rounded" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Test Mode</span>
                        <input type="checkbox" className="rounded" defaultChecked />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Preview */}
            <div className="flex-1 flex justify-center">
              <div
                className={`bg-white rounded-lg shadow-xl overflow-hidden transition-all duration-300 ${
                  previewDevice === 'mobile' ? 'w-80 h-[700px]' :
                  previewDevice === 'tablet' ? 'w-96 h-[800px]' :
                  'w-full max-w-2xl h-[900px]'
                }`}
              >
                {/* Mock device chrome for mobile/tablet */}
                {previewDevice !== 'desktop' && (
                  <div className="bg-gray-900 text-white px-4 py-2 text-center text-sm">
                    {previewDevice === 'mobile' ? 'iPhone Preview' : 'iPad Preview'}
                  </div>
                )}
                
                <div className="h-full overflow-y-auto">
                  {/* Paywall Header */}
                  {paywall.settings.closeButton && (
                    <div className="flex justify-end p-4">
                      <button className="text-gray-500 hover:text-gray-700">
                        ✕
                      </button>
                    </div>
                  )}
                  
                  {/* Paywall Content */}
                  <div className="px-6 pb-6">
                    <div className="space-y-6">
                      {paywall.components
                        .sort((a, b) => a.order - b.order)
                        .map(renderComponent)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Impressions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{paywall.analytics.impressions.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Total views</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Conversions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{paywall.analytics.conversions.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Successful purchases</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{paywall.analytics.conversionRate}%</div>
                <p className="text-xs text-muted-foreground">Purchases per view</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${paywall.analytics.revenue.toLocaleString()}</div>
                <p className="text-xs text-muted-foreground">Total generated</p>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <Card>
              <CardHeader>
                <CardTitle>Paywall Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-medium mb-3">Basic Information</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Name:</span>
                      <div className="font-medium">{paywall.name}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <div className="font-medium">{paywall.status}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">App ID:</span>
                      <div className="font-medium">{paywall.app_id}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Template:</span>
                      <div className="font-medium">{paywall.template_id || 'Custom'}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Display Settings</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Close Button:</span>
                      <span className={paywall.settings.closeButton ? 'text-green-600' : 'text-red-600'}>
                        {paywall.settings.closeButton ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Background Dismiss:</span>
                      <span className={paywall.settings.backgroundDismiss ? 'text-green-600' : 'text-red-600'}>
                        {paywall.settings.backgroundDismiss ? 'Enabled' : 'Disabled'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Frequency:</span>
                      <span className="capitalize">{paywall.settings.frequency}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Targeting</h4>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="text-gray-600">Platforms:</span>
                      <div className="font-medium">{paywall.targeting.platforms?.join(', ')}</div>
                    </div>
                    <div>
                      <span className="text-gray-600">Countries:</span>
                      <div className="font-medium">{paywall.targeting.countries?.join(', ') || 'All countries'}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Products</h4>
                  <div className="space-y-1">
                    {paywall.products.map(productId => (
                      <div key={productId} className="text-sm bg-gray-100 px-3 py-2 rounded">
                        {productId}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Export & Deploy</h4>
                  <div className="space-y-3">
                    <div className="p-4 border rounded-lg">
                      <h5 className="font-medium mb-2">Mobile SDK Configuration</h5>
                      <p className="text-sm text-gray-600 mb-3">
                        Export paywall configuration for iOS and Android SDKs
                      </p>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const iosConfig = {
                              paywall_id: paywall.id,
                              platform: "ios",
                              components: paywall.components,
                              products: paywall.products,
                              settings: paywall.settings,
                              targeting: paywall.targeting?.platforms?.includes('ios') ? paywall.targeting : { platforms: ['ios'] }
                            };
                            const blob = new Blob([JSON.stringify(iosConfig, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `paywall-${paywall.id}-ios.json`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                        >
                          iOS Config
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => {
                            const androidConfig = {
                              paywall_id: paywall.id,
                              platform: "android",
                              components: paywall.components,
                              products: paywall.products,
                              settings: paywall.settings,
                              targeting: paywall.targeting?.platforms?.includes('android') ? paywall.targeting : { platforms: ['android'] }
                            };
                            const blob = new Blob([JSON.stringify(androidConfig, null, 2)], { type: 'application/json' });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement('a');
                            a.href = url;
                            a.download = `paywall-${paywall.id}-android.json`;
                            document.body.appendChild(a);
                            a.click();
                            document.body.removeChild(a);
                            URL.revokeObjectURL(url);
                          }}
                        >
                          Android Config
                        </Button>
                      </div>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h5 className="font-medium mb-2">Web Integration</h5>
                      <p className="text-sm text-gray-600 mb-3">
                        Embed this paywall in your website or web app
                      </p>
                      <div className="bg-gray-100 p-3 rounded text-sm font-mono overflow-x-auto">
                        {`<iframe src="${typeof window !== 'undefined' ? window.location.origin : ''}/paywalls/${paywall.id}/embed" width="100%" height="600"></iframe>`}
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="mt-2"
                        onClick={() => {
                          const embedCode = `<iframe src="${window.location.origin}/paywalls/${paywall.id}/embed" width="100%" height="600"></iframe>`;
                          navigator.clipboard.writeText(embedCode);
                          alert('Embed code copied to clipboard!');
                        }}
                      >
                        Copy Embed Code
                      </Button>
                    </div>

                    <div className="p-4 border rounded-lg">
                      <h5 className="font-medium mb-2">API Integration</h5>
                      <p className="text-sm text-gray-600 mb-3">
                        Integrate via REST API
                      </p>
                      <div className="bg-gray-100 p-3 rounded text-sm font-mono">
                        GET /api/paywalls/{paywall.id}/config
                      </div>
                      <div className="text-xs text-gray-500 mt-2">
                        Use this endpoint to fetch paywall configuration dynamically
                      </div>
                    </div>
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