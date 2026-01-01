# Environment Configuration Guide

## Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Update the values in `.env` according to your environment.

## Available Environment Variables

### `VITE_API_URL`
**Required**: Yes  
**Default**: `http://localhost:3001/api`  
**Description**: Base URL for the backend API server

**Examples:**
```bash
# Local development
VITE_API_URL=http://localhost:3001/api

# Staging environment
VITE_API_URL=https://staging-api.yourapp.com/api

# Production environment
VITE_API_URL=https://api.yourapp.com/api
```

## Environment-Specific Configuration

### Development
```bash
VITE_API_URL=http://localhost:3001/api
```

### Staging
```bash
VITE_API_URL=https://staging-api.yourapp.com/api
```

### Production
```bash
VITE_API_URL=https://api.yourapp.com/api
```

## Notes

- All Vite environment variables must be prefixed with `VITE_`
- Changes to `.env` require restarting the dev server
- Never commit `.env` file to version control (it's in `.gitignore`)
- Always keep `.env.example` updated with new variables

## Usage in Code

Environment variables are accessed through `import.meta.env`:

```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

Our application uses centralized constants in `src/constants/apiConstants.ts` which automatically read from environment variables with fallback defaults.

## Troubleshooting

### API requests failing?
1. Verify `VITE_API_URL` is set correctly in `.env`
2. Ensure backend server is running
3. Check that the URL includes `/api` path if required
4. Restart the dev server after changing `.env`

### Environment variable not updating?
- Restart the Vite development server
- Clear browser cache
- Verify the variable name starts with `VITE_`
