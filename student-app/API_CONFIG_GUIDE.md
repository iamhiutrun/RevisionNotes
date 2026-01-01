# API Configuration Architecture

## Overview
All API-related configuration is centralized to avoid hard-coded URLs and make the application environment-agnostic.

## Architecture Layers

```
┌─────────────────────────────────────┐
│   Components/Pages (Presentation)   │
│   - Use API services                │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Services (API Layer)              │
│   - coursesAPI                      │
│   - revisionContentAPI              │
│   - questionSetsAPI                 │
│   - Uses API_ENDPOINTS              │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Constants (Configuration)         │
│   - API_CONFIG (base URL, timeout)  │
│   - API_ENDPOINTS (all endpoints)   │
│   - API_HEADERS                     │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   Environment Variables             │
│   - VITE_API_URL (from .env)        │
└─────────────────────────────────────┘
```

## Files Structure

```
student-app/
├── .env.example              # Template for environment variables
├── .env                      # Your local configuration (gitignored)
├── ENV_CONFIG.md            # Environment setup guide
└── src/
    ├── constants/
    │   └── apiConstants.ts   # API configuration constants
    └── services/
        └── api.ts            # API service implementations
```

## Configuration Flow

### 1. Environment Variable (.env)
```bash
VITE_API_URL=http://localhost:3001/api
```

### 2. API Constants (apiConstants.ts)
```typescript
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
};

export const API_ENDPOINTS = {
  COURSES: '/courses',
  COURSE_BY_ID: (id: string) => `/courses/${id}`,
};
```

### 3. API Service (api.ts)
```typescript
import { API_CONFIG, API_ENDPOINTS } from '../constants/apiConstants';

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
});

export const coursesAPI = {
  getById: async (id: string) => {
    const response = await api.get(API_ENDPOINTS.COURSE_BY_ID(id));
    return response.data;
  },
};
```

### 4. Component Usage
```typescript
import { coursesAPI } from '../services/api';

const fetchCourse = async () => {
  const response = await coursesAPI.getById(courseId);
  setCourse(response.data);
};
```

## Benefits

### ✅ No Hard-coded URLs
All API URLs come from environment variables with sensible defaults.

### ✅ Environment-Agnostic
Switch between dev/staging/production by changing `.env` file:
```bash
# Development
VITE_API_URL=http://localhost:3001/api

# Production
VITE_API_URL=https://api.production.com/api
```

### ✅ Centralized Configuration
Change API timeout or headers in one place (`apiConstants.ts`).

### ✅ Type-Safe Endpoints
```typescript
// ✅ Type-safe function
API_ENDPOINTS.COURSE_BY_ID(courseId)

// ❌ Error-prone string
`/courses/${courseId}`
```

### ✅ Easy Testing
Mock `API_CONFIG` in tests without changing code.

### ✅ Documentation
All endpoints visible in `API_ENDPOINTS` constant.

## Adding New Endpoints

### 1. Add to API Constants
```typescript
// src/constants/apiConstants.ts
export const API_ENDPOINTS = {
  // ... existing endpoints
  
  // Users
  USERS: '/users',
  USER_BY_ID: (id: string) => `/users/${id}`,
  USER_PROFILE: '/users/profile',
};
```

### 2. Create Service Function
```typescript
// src/services/api.ts
export const usersAPI = {
  getAll: async () => {
    const response = await api.get(API_ENDPOINTS.USERS);
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(API_ENDPOINTS.USER_BY_ID(id));
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get(API_ENDPOINTS.USER_PROFILE);
    return response.data;
  },
};
```

### 3. Use in Components
```typescript
import { usersAPI } from '../services/api';

const user = await usersAPI.getById(userId);
```

## Configuration Options

### API_CONFIG
```typescript
{
  BASE_URL: string,        // Base API URL (from env)
  TIMEOUT: number,         // Request timeout in ms
  RETRY_ATTEMPTS: number,  // Number of retry attempts
}
```

### API_HEADERS
```typescript
{
  CONTENT_TYPE: string,    // Default: 'application/json'
  ACCEPT: string,          // Default: 'application/json'
}
```

### HTTP_STATUS
```typescript
{
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  // ... more status codes
}
```

## Best Practices

### ✅ DO
- Use environment variables for all URLs
- Use `API_ENDPOINTS` for all paths
- Use `coursesAPI.getById()` service functions
- Keep all API config in `apiConstants.ts`
- Document new endpoints in constants

### ❌ DON'T
- Hard-code URLs: `fetch('http://localhost:3001/...')`
- Hard-code paths: `api.get('/courses/' + id)`
- Put config in components
- Duplicate endpoint strings
- Commit `.env` file

## Migration from Hard-coded URLs

### Before
```typescript
// ❌ Hard-coded URL
const response = await fetch('http://localhost:3001/api/courses');

// ❌ String concatenation
const response = await fetch(`http://localhost:3001/api/courses/${id}`);
```

### After
```typescript
// ✅ Service function
const response = await coursesAPI.getAll();

// ✅ Type-safe endpoint
const response = await coursesAPI.getById(id);
```

## Deployment

### Development
```bash
# .env
VITE_API_URL=http://localhost:3001/api
```

### Staging
```bash
# .env.staging
VITE_API_URL=https://staging-api.yourapp.com/api
```

### Production
Use your hosting provider's environment variable configuration:

**Vercel:**
```
Dashboard → Settings → Environment Variables
VITE_API_URL = https://api.yourapp.com/api
```

**Netlify:**
```
Site Settings → Build & Deploy → Environment
VITE_API_URL = https://api.yourapp.com/api
```

**Docker:**
```dockerfile
ENV VITE_API_URL=https://api.yourapp.com/api
```

## Testing

### Mock API Config
```typescript
import { API_CONFIG } from '../constants/apiConstants';

// Mock in tests
jest.mock('../constants/apiConstants', () => ({
  API_CONFIG: {
    BASE_URL: 'http://test-api.com',
    TIMEOUT: 5000,
  },
}));
```

### Mock API Service
```typescript
import { coursesAPI } from '../services/api';

jest.mock('../services/api', () => ({
  coursesAPI: {
    getById: jest.fn(),
  },
}));

coursesAPI.getById.mockResolvedValue({ data: mockCourse });
```

---

**Result**: Zero hard-coded URLs, fully configurable, production-ready! 🚀
