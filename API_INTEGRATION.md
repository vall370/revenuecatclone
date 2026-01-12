# API Integration Documentation

This document outlines the complete API integration setup for the RevenueCat Clone application.

## ✅ Completed Features

### 1. API Client Utilities
- **File**: `lib/api.ts`
- **Features**:
  - Comprehensive API client with authentication
  - Error handling and token management
  - Automatic token refresh and logout on 401
  - Support for all API endpoints from your Swagger documentation

### 2. Authentication System
- **Files**: `lib/auth-context.tsx`, `app/login/page.tsx`
- **Features**:
  - React Context for authentication state
  - JWT token management
  - Automatic redirection on auth state changes
  - Persistent login across browser sessions

### 3. Form Components
- **Files**: `components/forms/`
- **Forms Created**:
  - `LoginForm` - Handles user authentication
  - `AppCreateForm` - Creates new apps for projects
  - `ProductCreateForm` - Creates products for apps
- **Features**:
  - Type-safe forms based on API schemas
  - Proper error handling and validation
  - Loading states and user feedback

### 4. Data Fetching Hooks
- **File**: `hooks/use-api.ts`
- **Hooks Available**:
  - `useProjects()` - Fetch user's projects
  - `useApps(projectId)` - Fetch apps for a project
  - `useProducts(projectId, appId)` - Fetch products for an app
  - `useCustomers(projectId)` - Fetch customers for a project
  - `useCustomer(projectId, customerId)` - Fetch specific customer
  - `useHealthCheck()` - Check API connectivity
- **Features**:
  - Automatic authentication checks
  - Error handling and loading states
  - Refetch capabilities

### 5. Updated Pages
- **Dashboard** (`app/dashboard/page.tsx`):
  - API health check display
  - Project information
  - Authentication status
  - Placeholder for future metrics

- **Apps** (`app/apps/page.tsx`):
  - Real API integration for fetching apps
  - App creation modal with proper form
  - Error handling and loading states

- **Authentication Flow**:
  - Login page with form
  - Protected routes with authentication checks
  - Automatic redirects

### 6. UI Components
- **Files**: `components/ui/`
- **Components**:
  - `Input` - Styled input component
  - `Label` - Form label component
  - `Select` - Dropdown select component
  - Updated `Button` and `Card` components

### 7. Layout Enhancements
- **File**: `components/layout.tsx`
- **Features**:
  - User information display in sidebar
  - Logout functionality
  - Project ID display

## 🔧 Configuration

### API Base URL
The API client is configured to use your backend URL:
```
http://ocgw4s84c4g8og0co0ksskcw.65.109.134.47.sslip.io
```

### Environment Variables
You can override the API URL by setting:
```
NEXT_PUBLIC_API_URL=your_api_url_here
```

## 🚀 Usage

### 1. Login
Users can log in using:
- Project ID
- API Key

### 2. App Management
- View all apps for authenticated project
- Create new apps with platform-specific fields
- Apps display with proper metadata

### 3. Authentication
- Automatic token management
- Persistent sessions
- Secure logout functionality

## 📝 API Endpoints Integrated

Based on your `api-types.ts` file, the following endpoints are integrated:

- `GET /health` - Health check
- `POST /login` - User authentication
- `GET /projects` - List projects
- `GET /projects/{project_id}/apps` - List apps
- `POST /projects/{project_id}/apps` - Create app
- Plus additional endpoints for products and customers

## 🔒 Security Features

- JWT token storage in localStorage
- Automatic token cleanup on logout
- 401 error handling with automatic logout
- Protected routes with authentication checks

## 🎯 Next Steps

The foundation is now complete for:
1. Adding more product management features
2. Implementing customer analytics
3. Adding subscription management
4. Building revenue dashboards
5. Integrating with additional API endpoints

All components are type-safe and follow Next.js best practices for a production-ready application.