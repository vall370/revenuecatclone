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
import { TargetingCondition } from '@/lib/paywall-types';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Globe,
  Smartphone,
  User,
  Star,
  Zap,
  Filter,
  Info
} from 'lucide-react';

const CONDITION_TYPES = [
  { value: 'attribute', label: 'User Attribute', icon: User, description: 'Target based on user properties' },
  { value: 'location', label: 'Location', icon: Globe, description: 'Target by country or region' },
  { value: 'device', label: 'Device', icon: Smartphone, description: 'Target by device type or OS' },
  { value: 'subscription_status', label: 'Subscription Status', icon: Star, description: 'Target by subscription state' },
  { value: 'app_version', label: 'App Version', icon: Zap, description: 'Target by app version' },
  { value: 'custom', label: 'Custom Property', icon: Filter, description: 'Target by custom attributes' }
];

const OPERATORS = [
  { value: 'equals', label: 'equals' },
  { value: 'not_equals', label: 'does not equal' },
  { value: 'contains', label: 'contains' },
  { value: 'not_contains', label: 'does not contain' },
  { value: 'greater_than', label: 'is greater than' },
  { value: 'less_than', label: 'is less than' },
  { value: 'in', label: 'is one of' },
  { value: 'not_in', label: 'is not one of' }
];

const ATTRIBUTE_KEYS = {
  attribute: [
    'days_since_install',
    'session_count',
    'last_seen_days_ago',
    'total_revenue',
    'lifetime_value'
  ],
  location: [
    'country',
    'region',
    'city',
    'timezone'
  ],
  device: [
    'platform',
    'device_type',
    'os_version',
    'app_version'
  ],
  subscription_status: [
    'status',
    'product_id',
    'trial_period_days',
    'days_until_renewal'
  ],
  app_version: [
    'version',
    'build_number'
  ],
  custom: []
};

export default function CreateTargetingRulePage() {
  const [ruleName, setRuleName] = useState('');
  const [ruleDescription, setRuleDescription] = useState('');
  const [offeringId, setOfferingId] = useState('');
  const [priority, setPriority] = useState(1);
  const [conditions, setConditions] = useState<Partial<TargetingCondition>[]>([
    {
      id: 'condition-1',
      type: 'attribute',
      operator: 'equals',
      key: '',
      value: '',
      logic: undefined
    }
  ]);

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

  const addCondition = () => {
    const newCondition: Partial<TargetingCondition> = {
      id: `condition-${Date.now()}`,
      type: 'attribute',
      operator: 'equals',
      key: '',
      value: '',
      logic: conditions.length > 0 ? 'and' : undefined
    };
    setConditions([...conditions, newCondition]);
  };

  const removeCondition = (index: number) => {
    const newConditions = conditions.filter((_, i) => i !== index);
    // Remove logic from first condition if it exists
    if (newConditions.length > 0 && newConditions[0].logic) {
      newConditions[0] = { ...newConditions[0], logic: undefined };
    }
    setConditions(newConditions);
  };

  const updateCondition = (index: number, updates: Partial<TargetingCondition>) => {
    const newConditions = [...conditions];
    newConditions[index] = { ...newConditions[index], ...updates };
    setConditions(newConditions);
  };

  const handleSave = () => {
    const rule = {
      name: ruleName,
      description: ruleDescription,
      offering_id: offeringId,
      priority,
      conditions: conditions as TargetingCondition[],
      enabled: true
    };
    
    console.log('Creating targeting rule:', rule);
    // Here you would save to your API
    
    router.push('/targeting');
  };

  const getConditionIcon = (type: string) => {
    const conditionType = CONDITION_TYPES.find(t => t.value === type);
    if (conditionType) {
      const Icon = conditionType.icon;
      return <Icon className="h-4 w-4" />;
    }
    return <Filter className="h-4 w-4" />;
  };

  const getAvailableKeys = (type: string) => {
    return ATTRIBUTE_KEYS[type as keyof typeof ATTRIBUTE_KEYS] || [];
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push('/targeting')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Targeting
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create Targeting Rule</h1>
            <p className="text-gray-600">Define conditions to automatically assign offerings to customer segments</p>
          </div>
        </div>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="rule-name">Rule Name</Label>
                <Input
                  id="rule-name"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  placeholder="e.g., New Users from US"
                />
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Input
                  id="priority"
                  type="number"
                  min="1"
                  value={priority}
                  onChange={(e) => setPriority(parseInt(e.target.value))}
                />
                <div className="text-xs text-gray-500 mt-1">
                  Lower numbers = higher priority
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="rule-description">Description</Label>
              <Input
                id="rule-description"
                value={ruleDescription}
                onChange={(e) => setRuleDescription(e.target.value)}
                placeholder="Describe what this rule targets"
              />
            </div>

            <div>
              <Label htmlFor="offering">Target Offering</Label>
              <Select
                id="offering"
                value={offeringId}
                onChange={(e) => setOfferingId(e.target.value)}
              >
                <option value="">Select an offering</option>
                <option value="default">Default Offering</option>
                <option value="premium-trial">Premium Trial Offering</option>
                <option value="discount-offer">Discount Offering</option>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Conditions */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Targeting Conditions</CardTitle>
              <Button variant="outline" size="sm" onClick={addCondition}>
                <Plus className="h-4 w-4 mr-2" />
                Add Condition
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
              <Info className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <strong>How it works:</strong> Customers must match ALL conditions (AND logic) to receive this offering. 
                Rules are evaluated in priority order, and the first matching rule determines the offering.
              </div>
            </div>

            {conditions.map((condition, index) => (
              <div key={condition.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getConditionIcon(condition.type || 'attribute')}
                    <span className="font-medium">Condition {index + 1}</span>
                    {index > 0 && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded uppercase">
                        AND
                      </span>
                    )}
                  </div>
                  {conditions.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeCondition(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <Label>Type</Label>
                    <Select
                      value={condition.type}
                      onChange={(e) => updateCondition(index, { 
                        type: e.target.value as any, 
                        key: '' // Reset key when type changes
                      })}
                    >
                      {CONDITION_TYPES.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label>Attribute</Label>
                    {condition.type === 'custom' ? (
                      <Input
                        value={condition.key}
                        onChange={(e) => updateCondition(index, { key: e.target.value })}
                        placeholder="Custom attribute name"
                      />
                    ) : (
                      <Select
                        value={condition.key}
                        onChange={(e) => updateCondition(index, { key: e.target.value })}
                      >
                        <option value="">Select attribute</option>
                        {getAvailableKeys(condition.type || 'attribute').map(key => (
                          <option key={key} value={key}>
                            {key.replace('_', ' ')}
                          </option>
                        ))}
                      </Select>
                    )}
                  </div>

                  <div>
                    <Label>Operator</Label>
                    <Select
                      value={condition.operator}
                      onChange={(e) => updateCondition(index, { operator: e.target.value as any })}
                    >
                      {OPERATORS.map(op => (
                        <option key={op.value} value={op.value}>
                          {op.label}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div>
                    <Label>Value</Label>
                    <Input
                      value={condition.value}
                      onChange={(e) => updateCondition(index, { value: e.target.value })}
                      placeholder="Enter value"
                    />
                  </div>
                </div>

                {condition.type && CONDITION_TYPES.find(t => t.value === condition.type) && (
                  <div className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                    {CONDITION_TYPES.find(t => t.value === condition.type)?.description}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Preview */}
        <Card>
          <CardHeader>
            <CardTitle>Rule Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="text-sm">
                <strong>If a customer:</strong>
              </div>
              <div className="mt-2 space-y-1">
                {conditions.map((condition, index) => (
                  <div key={condition.id} className="text-sm">
                    {index > 0 && <span className="text-blue-600 font-medium">AND </span>}
                    <span>has {condition.key || '[attribute]'} that {condition.operator?.replace('_', ' ') || '[operator]'} {condition.value || '[value]'}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-sm">
                <strong>Then assign:</strong> {offeringId || '[offering]'}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => router.push('/targeting')}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!ruleName || !offeringId || conditions.some(c => !c.key || !c.value)}
          >
            <Save className="h-4 w-4 mr-2" />
            Create Rule
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}