# Troubleshooting

Common issues and solutions when using the surfgeo Node.js SDK.

## Tracking Not Working

### Check Script Key

**Problem:** Tracking requests are not being sent.

**Solution:**
1. Verify your script key is correct
2. Ensure it starts with `sk_`
3. Check it's between 20-50 characters
4. Verify it's set in environment variables

```javascript
// Enable debug mode to see what's happening
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  debug: true  // This will log errors
}));
```

### Verify Endpoint is Reachable

**Problem:** Network errors in debug logs.

**Solution:**
1. Check your internet connection
2. Verify the endpoint URL is correct
3. Check for firewall/proxy issues
4. Test endpoint manually:

```bash
curl -X POST https://api.surfgeo.com/api/track \
  -H "Content-Type: application/json" \
  -d '{"script_key":"sk_test","path":"/test","method":"GET","user_agent":"test"}'
```

### Check Middleware Installation

**Problem:** Middleware not tracking requests.

**Solution:**
1. Ensure middleware is installed before route handlers
2. Check middleware is applied to correct routes
3. Verify Express app is using the middleware

```javascript
// Correct order
app.use(surfgeo({ scriptKey: 'sk_...' }));
app.use(express.json());
app.get('/api/users', handler);

// Wrong order - middleware won't track
app.get('/api/users', handler);
app.use(surfgeo({ scriptKey: 'sk_...' }));
```

## Performance Issues

### High Latency

**Problem:** Requests are slow after installing SDK.

**Solution:**
1. SDK is non-blocking by design, but check:
2. Verify timeout is set correctly (default 50ms)
3. Check network latency to endpoint
4. Ensure tracking is async (should not block)

```javascript
// Reduce timeout if needed
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  timeout: 30  // Reduce from default 50ms
}));
```

### Memory Leaks

**Problem:** Memory usage increasing over time.

**Solution:**
1. Ensure you're not creating multiple client instances
2. Check for event listener leaks
3. Verify middleware is installed once, not per-request

```javascript
// Good - single instance
const middleware = surfgeo({ scriptKey: 'sk_...' });
app.use(middleware);

// Bad - creates new instance per request
app.use((req, res, next) => {
  const middleware = surfgeo({ scriptKey: 'sk_...' });
  middleware(req, res, next);
});
```

## TypeScript Errors

### Module Not Found

**Problem:** TypeScript can't find module types.

**Solution:**
1. Ensure `@types/node` is installed
2. Check `tsconfig.json` includes correct paths
3. Verify package is installed correctly

```bash
npm install --save-dev @types/node @types/express
```

### Type Errors

**Problem:** Type mismatches in TypeScript.

**Solution:**
1. Import types explicitly
2. Use type assertions if needed
3. Check TypeScript version (requires >= 4.0)

```typescript
import { surfgeoConfig } from '@surfgeo/node';

const config: surfgeoConfig = {
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
};
```

## Next.js Issues

### Edge Runtime Errors

**Problem:** Errors in Next.js Edge middleware.

**Solution:**
1. Edge runtime has limitations
2. Ensure you're using `createsurfgeoMiddleware` for App Router
3. Use `withsurfgeo` for Pages Router API routes

```typescript
// App Router - use edge middleware
import { createsurfgeoMiddleware } from '@surfgeo/node/nextjs';

// Pages Router - use wrapper
import { withsurfgeo } from '@surfgeo/node/nextjs';
```

### Middleware Not Running

**Problem:** Next.js middleware not executing.

**Solution:**
1. Check `middleware.ts` is in project root
2. Verify `matcher` config is correct
3. Ensure middleware is exported correctly

```typescript
// middleware.ts in project root
export const middleware = createsurfgeoMiddleware({
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
});

export const config = {
  matcher: '/api/:path*'  // Adjust as needed
};
```

## Version Compatibility

### Node.js Version

**Problem:** Errors on older Node.js versions.

**Solution:**
1. SDK requires Node.js >= 16.0.0
2. For Node < 18, `node-fetch` is required
3. Update Node.js if possible

```bash
# Check Node version
node --version

# Should be >= 16.0.0
```

### Express Version

**Problem:** Incompatible with Express version.

**Solution:**
1. SDK requires Express >= 4.0.0
2. Update Express if using older version

```bash
npm install express@latest
```

### Next.js Version

**Problem:** Next.js middleware not working.

**Solution:**
1. SDK requires Next.js >= 13.0.0
2. App Router requires Next.js 13+
3. Pages Router works with Next.js 12+ (but SDK requires 13+)

## Debug Mode

### Enable Debug Logging

```javascript
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  debug: true  // Enable debug mode
}));
```

### What Debug Mode Shows

- Configuration errors
- Network errors
- Timeout errors
- Payload validation errors

### Disable in Production

```javascript
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  debug: process.env.NODE_ENV === 'development'
}));
```

## Common Error Messages

### "scriptKey is required"

**Solution:** Provide a script key in configuration.

### "scriptKey must start with 'sk_'"

**Solution:** Ensure your script key starts with `sk_`.

### "timeout must be between 10 and 100ms"

**Solution:** Set timeout between 10-100ms.

### "endpoint must be a valid URL"

**Solution:** Provide a valid URL for the endpoint.

## Getting Help

If you're still experiencing issues:

1. **Check the logs** - Enable debug mode
2. **Review documentation** - See [API.md](./API.md)
3. **Check examples** - See [EXAMPLES.md](./EXAMPLES.md)
4. **Open an issue** - [GitHub Issues](https://github.com/thebisontech/surfgeo-node-aireferral-sdk/issues)

## Reporting Bugs

When reporting bugs, please include:

1. Node.js version
2. Framework version (Express/Next.js)
3. SDK version
4. Error messages (with debug mode enabled)
5. Minimal reproduction code

