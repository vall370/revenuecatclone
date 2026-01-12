'use client';

import { useState } from 'react';
import { ProductCreate } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ProductCreateFormProps {
  appId: string;
  onSuccess?: (product: unknown) => void;
  onCancel?: () => void;
}

export function ProductCreateForm({ appId, onSuccess, onCancel }: ProductCreateFormProps) {
  const [formData, setFormData] = useState<ProductCreate>({
    app_id: appId,
    display_name: '',
    store_identifier: '',
    type: 'subscription',
    status: 'active',
    description: '',
    duration: 'P1M',
    trial_period: '',
    grace_period: '',
    price: {
      amount: 0,
      currency: 'USD',
    },
    entitlement_ids: [],
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      onSuccess?.(formData);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      setError(error.response?.data?.message || error.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name.startsWith('price.')) {
      const priceField = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        price: {
          ...prev.price,
          [priceField]: priceField === 'amount' ? parseFloat(value) || 0 : value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Create New Product</CardTitle>
        <CardDescription>
          Add a new subscription or product to your app
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="display_name">Product Name</Label>
            <Input
              id="display_name"
              name="display_name"
              type="text"
              value={formData.display_name}
              onChange={handleChange}
              placeholder="Premium Subscription"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="store_identifier">Store Identifier</Label>
            <Input
              id="store_identifier"
              name="store_identifier"
              type="text"
              value={formData.store_identifier}
              onChange={handleChange}
              placeholder="com.example.premium"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Product Type</Label>
            <Select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="subscription">Subscription</option>
              <option value="consumable">Consumable</option>
              <option value="non_consumable">Non-consumable</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              required
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              name="description"
              type="text"
              value={formData.description || ''}
              onChange={handleChange}
              placeholder="Access to premium features"
            />
          </div>

          {formData.type === 'subscription' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration</Label>
                <Select
                  id="duration"
                  name="duration"
                  value={formData.duration || 'P1M'}
                  onChange={handleChange}
                >
                  <option value="P1W">1 Week</option>
                  <option value="P1M">1 Month</option>
                  <option value="P3M">3 Months</option>
                  <option value="P6M">6 Months</option>
                  <option value="P1Y">1 Year</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="trial_period">Trial Period</Label>
                <Select
                  id="trial_period"
                  name="trial_period"
                  value={formData.trial_period || ''}
                  onChange={handleChange}
                >
                  <option value="">No Trial</option>
                  <option value="P3D">3 Days</option>
                  <option value="P1W">1 Week</option>
                  <option value="P2W">2 Weeks</option>
                  <option value="P1M">1 Month</option>
                </Select>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price.amount">Price</Label>
              <Input
                id="price.amount"
                name="price.amount"
                type="number"
                step="0.01"
                min="0"
                value={formData.price?.amount || 0}
                onChange={handleChange}
                placeholder="9.99"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price.currency">Currency</Label>
              <Select
                id="price.currency"
                name="price.currency"
                value={formData.price?.currency || 'USD'}
                onChange={handleChange}
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="CAD">CAD</option>
              </Select>
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              type="submit" 
              className="flex-1"
              disabled={loading || !formData.display_name || !formData.store_identifier}
            >
              {loading ? 'Creating...' : 'Create Product'}
            </Button>
            {onCancel && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={onCancel}
                disabled={loading}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}