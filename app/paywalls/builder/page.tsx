'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AppLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/lib/auth-context';
import { useApps, useProducts } from '@/hooks/use-api';
import { 
  PaywallComponent, 
  PAYWALL_TEMPLATES, 
  COMPONENT_TYPES, 
  DEFAULT_STYLE,
  Paywall 
} from '@/lib/paywall-types';
import {
  ArrowLeft,
  Eye,
  Save,
  Settings,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Smartphone,
  Tablet,
  Monitor,
  Palette,
  Type,
  Layout,
  MousePointer
} from 'lucide-react';

export default function PaywallBuilderPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get('template');
  
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const { apps } = useApps(user?.projectId || null);
  const { products } = useProducts(user?.projectId || null, paywall.app_id || null);

  // Paywall state
  const [paywall, setPaywall] = useState<Partial<Paywall>>({
    name: 'New Paywall',
    description: '',
    app_id: '',
    project_id: user?.projectId || '',
    components: [],
    products: [],
    targeting: {
      platforms: ['ios', 'android']
    },
    settings: {
      closeButton: true,
      backgroundDismiss: true,
      frequency: 'session'
    },
    status: 'draft'
  });

  // Builder state
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [activeTab, setActiveTab] = useState<'design' | 'settings' | 'targeting'>('design');

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, authLoading, router]);

  useEffect(() => {
    // Load template if specified
    if (templateId) {
      const template = PAYWALL_TEMPLATES.find(t => t.id === templateId);
      if (template) {
        setPaywall(prev => ({
          ...prev,
          name: `${template.name} - Copy`,
          template_id: template.id,
          components: [...template.components],
          products: [...template.defaultProducts]
        }));
      }
    }
  }, [templateId]);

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

  const addComponent = (type: string) => {
    const componentType = COMPONENT_TYPES.find(ct => ct.type === type);
    if (!componentType) return;

    const newComponent: PaywallComponent = {
      id: `${type}-${Date.now()}`,
      type: type as any,
      data: componentType.defaultData,
      style: { ...DEFAULT_STYLE },
      order: paywall.components?.length || 0
    };

    setPaywall(prev => ({
      ...prev,
      components: [...(prev.components || []), newComponent]
    }));
  };

  const updateComponent = (id: string, updates: Partial<PaywallComponent>) => {
    setPaywall(prev => ({
      ...prev,
      components: prev.components?.map(comp => 
        comp.id === id ? { ...comp, ...updates } : comp
      ) || []
    }));
  };

  const deleteComponent = (id: string) => {
    setPaywall(prev => ({
      ...prev,
      components: prev.components?.filter(comp => comp.id !== id) || []
    }));
    setSelectedComponent(null);
  };

  const moveComponent = (id: string, direction: 'up' | 'down') => {
    const components = [...(paywall.components || [])];
    const index = components.findIndex(comp => comp.id === id);
    
    if (direction === 'up' && index > 0) {
      [components[index], components[index - 1]] = [components[index - 1], components[index]];
    } else if (direction === 'down' && index < components.length - 1) {
      [components[index], components[index + 1]] = [components[index + 1], components[index]];
    }

    // Update order values
    components.forEach((comp, idx) => {
      comp.order = idx;
    });

    setPaywall(prev => ({ ...prev, components }));
  };

  const renderComponent = (component: PaywallComponent) => {
    const isSelected = selectedComponent === component.id;
    
    return (
      <div
        key={component.id}
        className={`relative border-2 border-dashed ${
          isSelected ? 'border-blue-500' : 'border-transparent hover:border-gray-300'
        } rounded-lg p-2 cursor-pointer`}
        onClick={() => setSelectedComponent(component.id)}
      >
        {/* Component Controls */}
        {isSelected && (
          <div className="absolute -top-2 -right-2 flex gap-1 bg-white border rounded-lg shadow-sm p-1 z-10">
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                moveComponent(component.id, 'up');
              }}
              disabled={component.order === 0}
            >
              <ChevronUp className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                moveComponent(component.id, 'down');
              }}
              disabled={component.order === (paywall.components?.length || 0) - 1}
            >
              <ChevronDown className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation();
                deleteComponent(component.id);
              }}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}

        {/* Component Content */}
        <div 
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
      </div>
    );
  };

  const renderComponentContent = (component: PaywallComponent) => {
    switch (component.type) {
      case 'header':
        return (
          <div>
            <h1 className="text-2xl font-bold">{component.data.title}</h1>
            {component.data.subtitle && (
              <p className="mt-2 opacity-80">{component.data.subtitle}</p>
            )}
          </div>
        );
      
      case 'feature-list':
        return (
          <div>
            {component.data.title && (
              <h3 className="font-semibold mb-3">{component.data.title}</h3>
            )}
            <div className="space-y-2">
              {component.data.features?.map((feature: any, index: number) => (
                <div key={index} className="flex items-start gap-3">
                  <span className="text-lg">{feature.icon}</span>
                  <div>
                    <h4 className="font-medium">{feature.title}</h4>
                    <p className="text-sm opacity-75">{feature.description}</p>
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
              <h3 className="font-semibold mb-4">{component.data.title}</h3>
            )}
            <div className="grid gap-3">
              {paywall.products?.map((productId) => {
                const product = products?.find(p => p.id === productId);
                const isHighlighted = component.data.options?.find((opt: any) => opt.product_id === productId)?.highlighted;
                const badge = component.data.options?.find((opt: any) => opt.product_id === productId)?.badge;
                
                return (
                  <div 
                    key={productId} 
                    className={`border rounded-lg p-4 bg-white text-gray-900 relative ${
                      isHighlighted ? 'border-2 border-blue-500 shadow-md' : ''
                    }`}
                  >
                    {badge && (
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                        <span className="bg-blue-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                          {badge}
                        </span>
                      </div>
                    )}
                    <h4 className="font-semibold">
                      {product?.display_name || product?.name || productId}
                    </h4>
                    <p className="text-2xl font-bold mt-2">
                      {product?.price_string || '$9.99'}
                      {product?.period && <span className="text-base text-gray-600">/{product.period}</span>}
                    </p>
                    {product?.trial_period_days && (
                      <p className="text-sm opacity-75">{product.trial_period_days}-day free trial</p>
                    )}
                    {product?.intro_price && (
                      <p className="text-sm text-green-600">Special intro price: {product.intro_price}</p>
                    )}
                  </div>
                );
              })}
              {(!paywall.products || paywall.products.length === 0) && (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center text-gray-500">
                  No products selected
                </div>
              )}
            </div>
          </div>
        );

      case 'cta-button':
        return (
          <div>
            <button className="w-full py-3 px-6 rounded-lg font-semibold text-white bg-blue-600">
              {component.data.text}
            </button>
            {component.data.secondaryText && (
              <p className="mt-2 text-sm opacity-75">{component.data.secondaryText}</p>
            )}
          </div>
        );

      case 'text':
        return <div dangerouslySetInnerHTML={{ __html: component.data.content }} />;

      case 'image':
        return (
          <div>
            {component.data.url ? (
              <img
                src={component.data.url}
                alt={component.data.alt}
                className="w-full h-auto rounded-lg"
              />
            ) : (
              <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-500">Image placeholder</span>
              </div>
            )}
          </div>
        );

      default:
        return <div>Unknown component type: {component.type}</div>;
    }
  };

  const renderComponentEditor = () => {
    const component = paywall.components?.find(comp => comp.id === selectedComponent);
    if (!component) return null;

    return (
      <div className="space-y-4">
        <h3 className="font-semibold">Edit {component.type}</h3>
        
        {/* Component-specific editors */}
        {component.type === 'header' && (
          <div className="space-y-3">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={component.data.title || ''}
                onChange={(e) => updateComponent(component.id, {
                  data: { ...component.data, title: e.target.value }
                })}
              />
            </div>
            <div>
              <Label htmlFor="subtitle">Subtitle</Label>
              <Input
                id="subtitle"
                value={component.data.subtitle || ''}
                onChange={(e) => updateComponent(component.id, {
                  data: { ...component.data, subtitle: e.target.value }
                })}
              />
            </div>
          </div>
        )}

        {component.type === 'cta-button' && (
          <div className="space-y-3">
            <div>
              <Label htmlFor="button-text">Button Text</Label>
              <Input
                id="button-text"
                value={component.data.text || ''}
                onChange={(e) => updateComponent(component.id, {
                  data: { ...component.data, text: e.target.value }
                })}
              />
            </div>
            <div>
              <Label htmlFor="secondary-text">Secondary Text</Label>
              <Input
                id="secondary-text"
                value={component.data.secondaryText || ''}
                onChange={(e) => updateComponent(component.id, {
                  data: { ...component.data, secondaryText: e.target.value }
                })}
              />
            </div>
            <div>
              <Label htmlFor="action">Action</Label>
              <Select
                id="action"
                value={component.data.action || 'trial'}
                onChange={(e) => updateComponent(component.id, {
                  data: { ...component.data, action: e.target.value }
                })}
              >
                <option value="trial">Start Trial</option>
                <option value="purchase">Purchase</option>
                <option value="restore">Restore</option>
                <option value="close">Close</option>
              </Select>
            </div>
          </div>
        )}

        {/* Style Editor */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3">Styling</h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="bg-color">Background</Label>
              <Input
                id="bg-color"
                type="color"
                value={component.style.backgroundColor || '#FFFFFF'}
                onChange={(e) => updateComponent(component.id, {
                  style: { ...component.style, backgroundColor: e.target.value }
                })}
              />
            </div>
            <div>
              <Label htmlFor="text-color">Text Color</Label>
              <Input
                id="text-color"
                type="color"
                value={component.style.textColor || '#000000'}
                onChange={(e) => updateComponent(component.id, {
                  style: { ...component.style, textColor: e.target.value }
                })}
              />
            </div>
            <div>
              <Label htmlFor="font-size">Font Size</Label>
              <Select
                id="font-size"
                value={component.style.fontSize || '16px'}
                onChange={(e) => updateComponent(component.id, {
                  style: { ...component.style, fontSize: e.target.value }
                })}
              >
                <option value="12px">12px</option>
                <option value="14px">14px</option>
                <option value="16px">16px</option>
                <option value="18px">18px</option>
                <option value="20px">20px</option>
                <option value="24px">24px</option>
                <option value="28px">28px</option>
                <option value="32px">32px</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="alignment">Alignment</Label>
              <Select
                id="alignment"
                value={component.style.alignment || 'center'}
                onChange={(e) => updateComponent(component.id, {
                  style: { ...component.style, alignment: e.target.value as any }
                })}
              >
                <option value="left">Left</option>
                <option value="center">Center</option>
                <option value="right">Right</option>
              </Select>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/paywalls')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-xl font-semibold">{paywall.name}</h1>
            <p className="text-sm text-gray-600">Paywall Builder</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex border rounded-lg">
            <Button
              variant={previewDevice === 'mobile' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPreviewDevice('mobile')}
            >
              <Smartphone className="h-4 w-4" />
            </Button>
            <Button
              variant={previewDevice === 'tablet' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPreviewDevice('tablet')}
            >
              <Tablet className="h-4 w-4" />
            </Button>
            <Button
              variant={previewDevice === 'desktop' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setPreviewDevice('desktop')}
            >
              <Monitor className="h-4 w-4" />
            </Button>
          </div>
          
          <Button variant="outline" size="sm">
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button size="sm">
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Left Sidebar - Components & Settings */}
        <div className="w-80 border-r bg-gray-50 flex flex-col">
          {/* Tabs */}
          <div className="border-b bg-white">
            <div className="flex">
              <button
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'design' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'
                }`}
                onClick={() => setActiveTab('design')}
              >
                <Layout className="h-4 w-4 mr-2 inline" />
                Design
              </button>
              <button
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'settings' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'
                }`}
                onClick={() => setActiveTab('settings')}
              >
                <Settings className="h-4 w-4 mr-2 inline" />
                Settings
              </button>
              <button
                className={`flex-1 px-4 py-3 text-sm font-medium ${
                  activeTab === 'targeting' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600'
                }`}
                onClick={() => setActiveTab('targeting')}
              >
                <MousePointer className="h-4 w-4 mr-2 inline" />
                Targeting
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'design' && (
              <div className="space-y-6">
                {/* Add Components */}
                <div>
                  <h3 className="font-semibold mb-3">Add Components</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {COMPONENT_TYPES.map((componentType) => (
                      <Button
                        key={componentType.type}
                        variant="outline"
                        size="sm"
                        className="h-auto p-3 flex flex-col items-center gap-2"
                        onClick={() => addComponent(componentType.type)}
                      >
                        <span className="text-lg">{componentType.icon}</span>
                        <span className="text-xs">{componentType.name}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Component Editor */}
                {selectedComponent && (
                  <div className="border-t pt-4">
                    {renderComponentEditor()}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Paywall Settings</h3>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="paywall-name">Name</Label>
                      <Input
                        id="paywall-name"
                        value={paywall.name || ''}
                        onChange={(e) => setPaywall(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="paywall-description">Description</Label>
                      <Input
                        id="paywall-description"
                        value={paywall.description || ''}
                        onChange={(e) => setPaywall(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="app-select">App</Label>
                      <Select
                        id="app-select"
                        value={paywall.app_id || ''}
                        onChange={(e) => setPaywall(prev => ({ ...prev, app_id: e.target.value }))}
                      >
                        <option value="">Select an app</option>
                        {apps?.map(app => (
                          <option key={app.id} value={app.id}>{app.name}</option>
                        ))}
                      </Select>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Products</h4>
                  <div className="space-y-3">
                    <div>
                      <Label>Available Products</Label>
                      {products && products.length > 0 ? (
                        <div className="space-y-2 mt-2">
                          {products.map(product => (
                            <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex-1">
                                <div className="font-medium">{product.display_name || product.name}</div>
                                <div className="text-sm text-gray-600">
                                  {product.price_string} • {product.type}
                                  {product.trial_period_days && ` • ${product.trial_period_days} day trial`}
                                </div>
                              </div>
                              <input
                                type="checkbox"
                                checked={paywall.products?.includes(product.id) || false}
                                onChange={(e) => {
                                  const currentProducts = paywall.products || [];
                                  if (e.target.checked) {
                                    setPaywall(prev => ({
                                      ...prev,
                                      products: [...currentProducts, product.id]
                                    }));
                                  } else {
                                    setPaywall(prev => ({
                                      ...prev,
                                      products: currentProducts.filter(p => p !== product.id)
                                    }));
                                  }
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-sm text-gray-500 mt-2">
                          {paywall.app_id ? 'No products found for this app' : 'Select an app to view products'}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Display Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="close-button">Close Button</Label>
                      <input
                        type="checkbox"
                        id="close-button"
                        checked={paywall.settings?.closeButton || false}
                        onChange={(e) => setPaywall(prev => ({
                          ...prev,
                          settings: { ...prev.settings, closeButton: e.target.checked }
                        }))}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="background-dismiss">Background Dismiss</Label>
                      <input
                        type="checkbox"
                        id="background-dismiss"
                        checked={paywall.settings?.backgroundDismiss || false}
                        onChange={(e) => setPaywall(prev => ({
                          ...prev,
                          settings: { ...prev.settings, backgroundDismiss: e.target.checked }
                        }))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'targeting' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-semibold mb-3">Platform Targeting</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="ios-platform"
                        checked={paywall.targeting?.platforms?.includes('ios') || false}
                        onChange={(e) => {
                          const currentPlatforms = paywall.targeting?.platforms || [];
                          if (e.target.checked) {
                            setPaywall(prev => ({
                              ...prev,
                              targeting: {
                                ...prev.targeting,
                                platforms: [...currentPlatforms.filter(p => p !== 'ios'), 'ios']
                              }
                            }));
                          } else {
                            setPaywall(prev => ({
                              ...prev,
                              targeting: {
                                ...prev.targeting,
                                platforms: currentPlatforms.filter(p => p !== 'ios')
                              }
                            }));
                          }
                        }}
                      />
                      <Label htmlFor="ios-platform">iOS</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="android-platform"
                        checked={paywall.targeting?.platforms?.includes('android') || false}
                        onChange={(e) => {
                          const currentPlatforms = paywall.targeting?.platforms || [];
                          if (e.target.checked) {
                            setPaywall(prev => ({
                              ...prev,
                              targeting: {
                                ...prev.targeting,
                                platforms: [...currentPlatforms.filter(p => p !== 'android'), 'android']
                              }
                            }));
                          } else {
                            setPaywall(prev => ({
                              ...prev,
                              targeting: {
                                ...prev.targeting,
                                platforms: currentPlatforms.filter(p => p !== 'android')
                              }
                            }));
                          }
                        }}
                      />
                      <Label htmlFor="android-platform">Android</Label>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Geographic Targeting</h4>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="countries">Countries (comma-separated)</Label>
                      <Input
                        id="countries"
                        placeholder="US, CA, GB, DE, FR..."
                        value={paywall.targeting?.countries?.join(', ') || ''}
                        onChange={(e) => {
                          const countries = e.target.value ? e.target.value.split(',').map(c => c.trim()) : [];
                          setPaywall(prev => ({
                            ...prev,
                            targeting: {
                              ...prev.targeting,
                              countries
                            }
                          }));
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">User Segments</h4>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="user-segments">User Segments (comma-separated)</Label>
                      <Input
                        id="user-segments"
                        placeholder="new_users, trial_users, churned_users..."
                        value={paywall.targeting?.userSegments?.join(', ') || ''}
                        onChange={(e) => {
                          const userSegments = e.target.value ? e.target.value.split(',').map(s => s.trim()) : [];
                          setPaywall(prev => ({
                            ...prev,
                            targeting: {
                              ...prev.targeting,
                              userSegments
                            }
                          }));
                        }}
                      />
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>Common segments:</p>
                      <ul className="list-disc list-inside mt-1 space-y-1">
                        <li>new_users - Users who recently installed the app</li>
                        <li>trial_users - Users currently in a trial period</li>
                        <li>churned_users - Users who previously subscribed but cancelled</li>
                        <li>high_value_users - Users with high engagement or usage</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-3">Advanced Targeting</h4>
                  <div className="p-4 border rounded-lg">
                    <h5 className="font-medium mb-2">Conditional Targeting Rules</h5>
                    <p className="text-sm text-gray-600 mb-3">
                      Create sophisticated targeting rules to show different paywalls to specific customer segments automatically.
                    </p>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => router.push('/targeting')}
                    >
                      Manage Targeting Rules
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center - Preview */}
        <div className="flex-1 bg-gray-100 p-8 flex items-center justify-center">
          <div
            className={`bg-white rounded-lg shadow-lg overflow-hidden ${
              previewDevice === 'mobile' ? 'w-80 h-[600px]' :
              previewDevice === 'tablet' ? 'w-96 h-[700px]' :
              'w-full max-w-2xl h-[800px]'
            }`}
          >
            <div className="h-full overflow-y-auto p-6">
              {paywall.components && paywall.components.length > 0 ? (
                <div className="space-y-4">
                  {paywall.components
                    .sort((a, b) => a.order - b.order)
                    .map(renderComponent)}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <Plus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Add components to start building your paywall</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}