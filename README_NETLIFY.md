# Netlify Deployment

## No Configuration Needed!

The API base URL is **hardcoded in the code** to always use:
```
https://panel.iconapp.co/api/v1
```

This means:
- ✅ **No Netlify environment variables needed**
- ✅ **No configuration required**
- ✅ **Works out of the box on Netlify**

The code automatically uses the production API URL in all environments (local development, Netlify, etc.) without requiring any environment variable configuration.

### For Local Development (Optional)

If you want to use a different API URL for local development, you can create a `.env` file in the project root:

```env
VITE_API_BASE_URL=https://your-local-api-url.com/api/v1
```

This is **completely optional** - if not set, it will always use the production URL.

### Verification

After deploying to Netlify:
1. Open your deployed site
2. Open browser DevTools (F12) → Console
3. You should see: `API Base URL configured: https://panel.iconapp.co/api/v1`
4. When you make API requests, the console will show the full URL being called

### Troubleshooting

If you see any issues:
1. Check the browser console for the "API Base URL configured" message
2. Check the "API Request" logs to see what URL is actually being called
3. The code includes multiple fallbacks to ensure the production URL is always used
