# Student Portal Troubleshooting

## Quick Check

1. **Is student portal running?**
   ```bash
   curl http://localhost:3000
   ```
   Should show HTML content.

2. **Is backend API working?**
   ```bash
   curl http://localhost:3001/api/revision-content
   ```
   Should show JSON data.

3. **Check environment variables:**
   ```bash
   cat student-app/.env
   ```
   Should show: `VITE_API_URL=http://localhost:3001/api`

## Common Issues

### Issue 1: Blank Page
- **Cause**: Vite not loading .env file
- **Fix**: Restart student app
  ```bash
  pkill -f "vite.*student-app"
  cd student-app && npm run dev
  ```

### Issue 2: CORS Errors
- **Cause**: Backend not allowing localhost:3000
- **Fix**: Check backend/.env has `ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000`

### Issue 3: No Data Showing
- **Cause**: No content in database
- **Fix**: 
  1. Open admin portal: http://localhost:5173
  2. Create revision content
  3. Click "Save Set"
  4. Refresh student portal

### Issue 4: 404 Errors
- **Cause**: API URL incorrect
- **Fix**: Verify student-app/.env has correct `VITE_API_URL`

## Test API Connection

Open browser console (F12) and run:
```javascript
fetch('http://localhost:3001/api/revision-content')
  .then(r => r.json())
  .then(console.log)
```

Should return data array.

## Restart All Services

```bash
npm run stop:all
npm run start:all
```

## Check Logs

Student app logs:
```bash
# In terminal running student app
```

Backend logs:
```bash
# In terminal running backend
```
