'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '../lib/api';
import { useAuth } from '../lib/auth-context';

export function useProjects() {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getProjects();
        setProjects(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch projects');
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [isAuthenticated]);

  return { projects, loading, error, refetch: () => setLoading(true) };
}

export function useApps(projectId: string | null) {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId) {
      setLoading(false);
      return;
    }

    const fetchApps = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getApps(projectId);
        setApps(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch apps');
        setApps([]);
      } finally {
        setLoading(false);
      }
    };

    fetchApps();
  }, [isAuthenticated, projectId]);

  return { apps, loading, error, refetch: () => setLoading(true) };
}

export function useHealthCheck() {
  const [health, setHealth] = useState<{ [key: string]: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.healthCheck();
        setHealth(data);
      } catch (err: any) {
        setError(err.message || 'Health check failed');
        setHealth(null);
      } finally {
        setLoading(false);
      }
    };

    checkHealth();
  }, []);

  return { health, loading, error };
}

export function useProducts(projectId: string | null, appId: string | null) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId || !appId) {
      setLoading(false);
      return;
    }

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getAppProducts(projectId, appId);
        setProducts(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch products');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [isAuthenticated, projectId, appId]);

  return { products, loading, error, refetch: () => setLoading(true) };
}

export function useCustomers(projectId: string | null) {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId) {
      setLoading(false);
      return;
    }

    const fetchCustomers = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getCustomers(projectId);
        setCustomers(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch customers');
        setCustomers([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [isAuthenticated, projectId]);

  return { customers, loading, error, refetch: () => setLoading(true) };
}

export function useCustomer(projectId: string | null, customerId: string | null) {
  const [customer, setCustomer] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId || !customerId) {
      setLoading(false);
      return;
    }

    const fetchCustomer = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getCustomer(projectId, customerId);
        setCustomer(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch customer');
        setCustomer(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomer();
  }, [isAuthenticated, projectId, customerId]);

  return { customer, loading, error, refetch: () => setLoading(true) };
}

export function useSubscriptions(projectId: string | null) {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId) {
      setLoading(false);
      return;
    }

    const fetchSubscriptions = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getSubscriptions(projectId);
        setSubscriptions(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch subscriptions');
        setSubscriptions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptions();
  }, [isAuthenticated, projectId]);

  return { subscriptions, loading, error, refetch: () => setLoading(true) };
}

export function useAnalytics(projectId: string | null, timeframe: string = '30d') {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId) {
      setLoading(false);
      return;
    }

    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getAnalytics(projectId, timeframe);
        setAnalytics(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch analytics');
        setAnalytics(null);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [isAuthenticated, projectId, timeframe]);

  return { analytics, loading, error, refetch: () => setLoading(true) };
}

export function useRevenue(projectId: string | null, timeframe: string = '30d') {
  const [revenue, setRevenue] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId) {
      setLoading(false);
      return;
    }

    const fetchRevenue = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getRevenue(projectId, timeframe);
        setRevenue(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch revenue');
        setRevenue(null);
      } finally {
        setLoading(false);
      }
    };

    fetchRevenue();
  }, [isAuthenticated, projectId, timeframe]);

  return { revenue, loading, error, refetch: () => setLoading(true) };
}

export function useMetrics(projectId: string | null) {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !projectId) {
      setLoading(false);
      return;
    }

    const fetchMetrics = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await apiClient.getMetrics(projectId);
        setMetrics(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch metrics');
        setMetrics(null);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [isAuthenticated, projectId]);

  return { metrics, loading, error, refetch: () => setLoading(true) };
}