import axios, { AxiosError } from 'axios';
import { components } from '../api-types';

type ApiComponents = components['schemas'];
type LoginRequest = ApiComponents['LoginRequest'];
type LoginResponse = ApiComponents['LoginResponse'];
type App = ApiComponents['App'];
type AppCreate = ApiComponents['AppCreate'];
type Product = ApiComponents['Product'];
type ProductCreate = ApiComponents['ProductCreate'];
type Customer = ApiComponents['Customer'];
type CustomerCreate = ApiComponents['CustomerCreate'];

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://ocgw4s84c4g8og0co0ksskcw.65.109.134.47.sslip.io';

class ApiClient {
  private axiosInstance;
  private token: string | null = null;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.axiosInstance.interceptors.request.use((config) => {
      if (this.token) {
        config.headers.Authorization = `Bearer ${this.token}`;
      }
      return config;
    });

    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.token = null;
          if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );

    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
  }

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  clearToken() {
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.axiosInstance.post<LoginResponse>('/login', credentials);
    if (response.data.token) {
      this.setToken(response.data.token);
    }
    return response.data;
  }

  async healthCheck(): Promise<{ [key: string]: string }> {
    const response = await this.axiosInstance.get<{ [key: string]: string }>('/health');
    return response.data;
  }

  async getProjects(): Promise<unknown> {
    const response = await this.axiosInstance.get('/projects');
    return response.data;
  }

  async getApps(projectId: string): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/apps`);
    return response.data;
  }

  async createApp(projectId: string, appData: AppCreate): Promise<App> {
    const response = await this.axiosInstance.post<App>(`/projects/${projectId}/apps`, appData);
    return response.data;
  }

  async getAppProducts(projectId: string, appId: string): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/apps/${appId}/products`);
    return response.data;
  }

  async createProduct(projectId: string, appId: string, productData: ProductCreate): Promise<Product> {
    const response = await this.axiosInstance.post<Product>(`/projects/${projectId}/apps/${appId}/products`, productData);
    return response.data;
  }

  async getCustomers(projectId: string): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/customers`);
    return response.data;
  }

  async createCustomer(projectId: string, customerData: CustomerCreate): Promise<Customer> {
    const response = await this.axiosInstance.post<Customer>(`/projects/${projectId}/customers`, customerData);
    return response.data;
  }

  async getCustomer(projectId: string, customerId: string): Promise<Customer> {
    const response = await this.axiosInstance.get<Customer>(`/projects/${projectId}/customers/${customerId}`);
    return response.data;
  }

  // Analytics endpoints
  async getSubscriptions(projectId: string): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/subscriptions`);
    return response.data;
  }

  async getAnalytics(projectId: string, timeframe: string = '30d'): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/analytics?timeframe=${timeframe}`);
    return response.data;
  }

  async getRevenue(projectId: string, timeframe: string = '30d'): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/revenue?timeframe=${timeframe}`);
    return response.data;
  }

  async getMetrics(projectId: string): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/metrics`);
    return response.data;
  }

  async getEntitlements(projectId: string): Promise<unknown> {
    const response = await this.axiosInstance.get(`/projects/${projectId}/entitlements`);
    return response.data;
  }
}

const apiClient = new ApiClient();

export { apiClient, ApiClient };
export type { LoginRequest, LoginResponse, App, AppCreate, Product, ProductCreate, Customer, CustomerCreate };