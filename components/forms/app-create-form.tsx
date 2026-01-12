'use client';

import { useState } from 'react';
import { AppCreate, apiClient } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AppCreateFormProps {
  projectId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AppCreateForm({ projectId, onSuccess, onCancel }: AppCreateFormProps) {
  const [formData, setFormData] = useState<AppCreate>({
    name: '',
    type: 'ios',
    bundle_id: '',
    package_name: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { isAuthenticated } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    
    setLoading(true);
    setError(null);

    try {
      await apiClient.createApp(projectId, formData);
      onSuccess?.();
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      setError(error.response?.data?.message || error.message || 'Failed to create app');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Create New App</CardTitle>
        <CardDescription>
          Add a new app to your project
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">App Name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="My Amazing App"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="type">Platform</Label>
            <Select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="ios">iOS</option>
              <option value="android">Android</option>
              <option value="web">Web</option>
            </Select>
          </div>

          {formData.type === 'ios' && (
            <div className="space-y-2">
              <Label htmlFor="bundle_id">Bundle ID</Label>
              <Input
                id="bundle_id"
                name="bundle_id"
                type="text"
                value={formData.bundle_id || ''}
                onChange={handleChange}
                placeholder="com.example.myapp"
              />
            </div>
          )}

          {formData.type === 'android' && (
            <div className="space-y-2">
              <Label htmlFor="package_name">Package Name</Label>
              <Input
                id="package_name"
                name="package_name"
                type="text"
                value={formData.package_name || ''}
                onChange={handleChange}
                placeholder="com.example.myapp"
              />
            </div>
          )}

          {error && (
            <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <Button 
              type="submit" 
              className="flex-1"
              disabled={loading || !formData.name || !formData.type}
            >
              {loading ? 'Creating...' : 'Create App'}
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