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
import { useApps } from '@/hooks/use-api';
import { ExperimentVariant, TargetingCondition } from '@/lib/paywall-types';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  TestTube,
  Users,
  Target,
  Info,
  AlertTriangle,
  Play,
  Calendar,
  Zap
} from 'lucide-react';

const ENROLLMENT_CONDITION_TYPES = [
  { value: 'attribute', label: 'User Attribute', description: 'Target based on user properties' },
  { value: 'location', label: 'Location', description: 'Target by country or region' },
  { value: 'device', label: 'Device', description: 'Target by device type or OS' },
  { value: 'subscription_status', label: 'Subscription Status', description: 'Target by subscription state' },
  { value: 'app_version', label: 'App Version', description: 'Target by app version' }
];

const OPERATORS = [
  { value: 'equals', label: 'equals' },
  { value: 'not_equals', label: 'does not equal' },
  { value: 'contains', label: 'contains' },
  { value: 'greater_than', label: 'is greater than' },
  { value: 'less_than', label: 'is less than' },
  { value: 'in', label: 'is one of' }
];

export default function CreateExperimentPage() {
  const [step, setStep] = useState<'setup' | 'variants' | 'enrollment' | 'review'>('setup');
  
  // Basic setup
  const [experimentName, setExperimentName] = useState('');
  const [experimentDescription, setExperimentDescription] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [appId, setAppId] = useState('');
  const [sampleSize, setSampleSize] = useState(1000);
  const [durationDays, setDurationDays] = useState(14);
  const [confidenceLevel, setConfidenceLevel] = useState(95);
  
  // Variants
  const [variants, setVariants] = useState<Partial<ExperimentVariant>[]>([
    {
      id: 'control',
      name: 'Control',
      description: 'Current offering',
      offering_id: '',
      traffic_allocation: 50,
      is_control: true,
      analytics: {
        participants: 0,
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        revenue: 0,
        arpu: 0
      }
    },
    {
      id: 'variant-1',
      name: 'Variant A',
      description: 'Test offering',
      offering_id: '',
      traffic_allocation: 50,
      is_control: false,
      analytics: {
        participants: 0,
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        revenue: 0,
        arpu: 0
      }
    }
  ]);
  
  // Enrollment criteria
  const [enrollmentCriteria, setEnrollmentCriteria] = useState<Partial<TargetingCondition>[]>([
    {
      id: 'criteria-1',
      type: 'attribute',
      operator: 'greater_than',
      key: 'days_since_install',
      value: 1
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

  const addVariant = () => {
    const newVariant: Partial<ExperimentVariant> = {
      id: `variant-${variants.length}`,
      name: `Variant ${String.fromCharCode(64 + variants.length)}`,
      description: '',
      offering_id: '',
      traffic_allocation: 0,
      is_control: false,
      analytics: {
        participants: 0,
        impressions: 0,
        conversions: 0,
        conversionRate: 0,
        revenue: 0,
        arpu: 0
      }
    };
    setVariants([...variants, newVariant]);
  };

  const removeVariant = (index: number) => {
    if (variants.length <= 2) return; // Keep at least control + 1 variant
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, updates: Partial<ExperimentVariant>) => {
    const newVariants = [...variants];
    newVariants[index] = { ...newVariants[index], ...updates };
    setVariants(newVariants);
  };

  const addEnrollmentCriteria = () => {
    const newCriteria: Partial<TargetingCondition> = {
      id: `criteria-${Date.now()}`,
      type: 'attribute',
      operator: 'equals',
      key: '',
      value: '',
      logic: enrollmentCriteria.length > 0 ? 'and' : undefined
    };
    setEnrollmentCriteria([...enrollmentCriteria, newCriteria]);
  };

  const removeEnrollmentCriteria = (index: number) => {
    const newCriteria = enrollmentCriteria.filter((_, i) => i !== index);
    if (newCriteria.length > 0 && newCriteria[0].logic) {
      newCriteria[0] = { ...newCriteria[0], logic: undefined };
    }
    setEnrollmentCriteria(newCriteria);
  };

  const updateEnrollmentCriteria = (index: number, updates: Partial<TargetingCondition>) => {
    const newCriteria = [...enrollmentCriteria];
    newCriteria[index] = { ...newCriteria[index], ...updates };
    setEnrollmentCriteria(newCriteria);
  };

  const totalTrafficAllocation = variants.reduce((sum, v) => sum + (v.traffic_allocation || 0), 0);

  const handleSave = () => {
    const experiment = {
      name: experimentName,
      description: experimentDescription,
      hypothesis,
      app_id: appId,
      sample_size: sampleSize,
      duration_days: durationDays,
      confidence_level: confidenceLevel,
      variants: variants as ExperimentVariant[],
      enrollment_criteria: enrollmentCriteria as TargetingCondition[],
      status: 'draft'
    };
    
    console.log('Creating experiment:', experiment);
    // Here you would save to your API
    
    router.push('/experiments');
  };

  const nextStep = () => {
    const steps = ['setup', 'variants', 'enrollment', 'review'] as const;
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const prevStep = () => {
    const steps = ['setup', 'variants', 'enrollment', 'review'] as const;
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const getStepIcon = (stepName: string) => {
    switch (stepName) {
      case 'setup': return <TestTube className="h-4 w-4" />;
      case 'variants': return <Zap className="h-4 w-4" />;
      case 'enrollment': return <Users className="h-4 w-4" />;
      case 'review': return <Play className="h-4 w-4" />;
      default: return <TestTube className="h-4 w-4" />;
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.push('/experiments')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Experiments
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Create Experiment</h1>
            <p className="text-gray-600">Test different offerings to optimize revenue</p>
          </div>
        </div>

        {/* Progress Steps */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              {[
                { key: 'setup', label: 'Setup' },
                { key: 'variants', label: 'Variants' },
                { key: 'enrollment', label: 'Enrollment' },
                { key: 'review', label: 'Review' }
              ].map((stepItem, index) => (
                <div key={stepItem.key} className="flex items-center">
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                    step === stepItem.key ? 'bg-blue-100 text-blue-700' : 'text-gray-600'
                  }`}>
                    {getStepIcon(stepItem.key)}
                    <span className="font-medium">{stepItem.label}</span>
                  </div>
                  {index < 3 && <div className="w-8 h-0.5 bg-gray-300 mx-2" />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Step Content */}
        {step === 'setup' && (
          <Card>
            <CardHeader>
              <CardTitle>Experiment Setup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="exp-name">Experiment Name</Label>
                  <Input
                    id="exp-name"
                    value={experimentName}
                    onChange={(e) => setExperimentName(e.target.value)}
                    placeholder="e.g., Premium vs Pro Pricing Test"
                  />
                </div>
                <div>
                  <Label htmlFor="app-select">App</Label>
                  <Select
                    id="app-select"
                    value={appId}
                    onChange={(e) => setAppId(e.target.value)}
                  >
                    <option value="">Select an app</option>
                    {apps?.map(app => (
                      <option key={app.id} value={app.id}>{app.name}</option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="exp-description">Description</Label>
                <Input
                  id="exp-description"
                  value={experimentDescription}
                  onChange={(e) => setExperimentDescription(e.target.value)}
                  placeholder="What are you testing?"
                />
              </div>

              <div>
                <Label htmlFor="hypothesis">Hypothesis (Optional)</Label>
                <Input
                  id="hypothesis"
                  value={hypothesis}
                  onChange={(e) => setHypothesis(e.target.value)}
                  placeholder="What do you expect to happen and why?"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="sample-size">Sample Size</Label>
                  <Input
                    id="sample-size"
                    type="number"
                    min="100"
                    value={sampleSize}
                    onChange={(e) => setSampleSize(parseInt(e.target.value))}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Minimum recommended: 1000 users
                  </div>
                </div>
                <div>
                  <Label htmlFor="duration">Duration (Days)</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="7"
                    max="90"
                    value={durationDays}
                    onChange={(e) => setDurationDays(parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <Label htmlFor="confidence">Confidence Level (%)</Label>
                  <Select
                    id="confidence"
                    value={confidenceLevel.toString()}
                    onChange={(e) => setConfidenceLevel(parseInt(e.target.value))}
                  >
                    <option value="90">90%</option>
                    <option value="95">95%</option>
                    <option value="99">99%</option>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'variants' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Experiment Variants</CardTitle>
                <Button variant="outline" size="sm" onClick={addVariant}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Variant
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  Each variant represents a different offering you want to test. Traffic allocation must total 100%.
                </div>
              </div>

              {totalTrafficAllocation !== 100 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mt-0.5" />
                  <div className="text-sm text-yellow-800">
                    Traffic allocation adds up to {totalTrafficAllocation}%. It should equal 100%.
                  </div>
                </div>
              )}

              {variants.map((variant, index) => (
                <div key={variant.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{variant.name}</span>
                      {variant.is_control && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Control</span>
                      )}
                    </div>
                    {!variant.is_control && variants.length > 2 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeVariant(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <Label>Variant Name</Label>
                      <Input
                        value={variant.name || ''}
                        onChange={(e) => updateVariant(index, { name: e.target.value })}
                        placeholder="Variant name"
                      />
                    </div>
                    <div>
                      <Label>Offering</Label>
                      <Select
                        value={variant.offering_id || ''}
                        onChange={(e) => updateVariant(index, { offering_id: e.target.value })}
                      >
                        <option value="">Select offering</option>
                        <option value="default">Default Offering</option>
                        <option value="premium-trial">Premium Trial</option>
                        <option value="discount-offer">Discount Offer</option>
                        <option value="pro-premium">Pro Premium</option>
                      </Select>
                    </div>
                    <div>
                      <Label>Traffic Allocation (%)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="100"
                        value={variant.traffic_allocation || 0}
                        onChange={(e) => updateVariant(index, { traffic_allocation: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Input
                      value={variant.description || ''}
                      onChange={(e) => updateVariant(index, { description: e.target.value })}
                      placeholder="What's different about this variant?"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {step === 'enrollment' && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Enrollment Criteria</CardTitle>
                <Button variant="outline" size="sm" onClick={addEnrollmentCriteria}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Criteria
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
                <Info className="h-4 w-4 text-blue-600 mt-0.5" />
                <div className="text-sm text-blue-800">
                  Define which customers are eligible to participate in this experiment. Only customers matching ALL criteria will be enrolled.
                </div>
              </div>

              {enrollmentCriteria.map((criteria, index) => (
                <div key={criteria.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      <span className="font-medium">Criteria {index + 1}</span>
                      {index > 0 && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded uppercase">
                          AND
                        </span>
                      )}
                    </div>
                    {enrollmentCriteria.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeEnrollmentCriteria(index)}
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
                        value={criteria.type || 'attribute'}
                        onChange={(e) => updateEnrollmentCriteria(index, { type: e.target.value as any })}
                      >
                        {ENROLLMENT_CONDITION_TYPES.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div>
                      <Label>Attribute</Label>
                      <Input
                        value={criteria.key || ''}
                        onChange={(e) => updateEnrollmentCriteria(index, { key: e.target.value })}
                        placeholder="e.g., days_since_install"
                      />
                    </div>

                    <div>
                      <Label>Operator</Label>
                      <Select
                        value={criteria.operator || 'equals'}
                        onChange={(e) => updateEnrollmentCriteria(index, { operator: e.target.value as any })}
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
                        value={criteria.value || ''}
                        onChange={(e) => updateEnrollmentCriteria(index, { value: e.target.value })}
                        placeholder="Enter value"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {step === 'review' && (
          <Card>
            <CardHeader>
              <CardTitle>Review & Launch</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Experiment Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">{experimentName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Sample Size:</span>
                      <span className="font-medium">{sampleSize.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">{durationDays} days</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Confidence:</span>
                      <span className="font-medium">{confidenceLevel}%</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-3">Variants ({variants.length})</h4>
                  <div className="space-y-2">
                    {variants.map((variant) => (
                      <div key={variant.id} className="flex justify-between items-center text-sm">
                        <span>{variant.name}</span>
                        <span className="font-medium">{variant.traffic_allocation}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">Enrollment Criteria</h4>
                <div className="bg-gray-50 p-3 rounded-lg text-sm">
                  <div className="font-medium">Customers will be enrolled if they:</div>
                  <div className="mt-1 space-y-1">
                    {enrollmentCriteria.map((criteria, index) => (
                      <div key={criteria.id}>
                        {index > 0 && <span className="text-blue-600 font-medium">AND </span>}
                        <span>have {criteria.key} that {criteria.operator?.replace('_', ' ')} {criteria.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {hypothesis && (
                <div>
                  <h4 className="font-medium mb-2">Hypothesis</h4>
                  <div className="bg-blue-50 p-3 rounded-lg text-sm text-blue-800">
                    {hypothesis}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={step === 'setup'}
          >
            Previous
          </Button>
          
          {step === 'review' ? (
            <Button 
              onClick={handleSave}
              disabled={!experimentName || !appId || totalTrafficAllocation !== 100}
            >
              <Save className="h-4 w-4 mr-2" />
              Create Experiment
            </Button>
          ) : (
            <Button
              onClick={nextStep}
              disabled={
                (step === 'setup' && (!experimentName || !appId)) ||
                (step === 'variants' && totalTrafficAllocation !== 100) ||
                (step === 'enrollment' && enrollmentCriteria.some(c => !c.key || !c.value))
              }
            >
              Next
            </Button>
          )}
        </div>
      </div>
    </AppLayout>
  );
}