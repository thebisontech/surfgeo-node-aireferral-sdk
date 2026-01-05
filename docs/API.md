# API Reference

Complete API documentation for the surfgeo Node.js SDK.

## Core Client

### `surfgeoClient`

The core tracking client class.

#### Constructor

```typescript
new surfgeoClient(config: surfgeoConfig)
```

Creates a new surfgeo client instance.

**Parameters:**
- `config` (surfgeoConfig): Configuration object

**Throws:**
- Error if configuration is invalid

**Example:**
```typescript
import { surfgeoClient } from '@surfgeo/node';

const client = new surfgeoClient({
  scriptKey: 'sk_your_key_here'
});
```

#### Methods

##### `track(payload: TrackingPayload): Promise<void>`

Sends a tracking event to the surfgeo API.

**Parameters:**
- `payload` (TrackingPayload): Tracking payload object

**Returns:**
- `Promise<void>`: Resolves immediately (fire-and-forget)

**Example:**
```typescript
await client.track({
  timestamp: Math.floor(Date.now() / 1000),
  path: '/api/users',
  method: 'GET',
  user_agent: 'Mozilla/5.0',
  status_code: 200
});
```

##### `validate(): boolean`

Validates the client configuration.

**Returns:**
- `boolean`: True if configuration is valid

## Express Middleware

### `surfgeo(config: surfgeoConfig)`

Creates Express middleware for tracking requests.

**Parameters:**
- `config` (surfgeoConfig): Configuration object

**Returns:**
- Middleware function: `(req: Request, res: Response, next: NextFunction) => void`

**Example:**
```typescript
import { surfgeo } from '@surfgeo/node';

app.use(surfgeo({
  scriptKey: 'sk_your_key_here'
}));
```

## Next.js Middleware

### `createsurfgeoMiddleware(config: surfgeoConfig)`

Creates Next.js Edge middleware for App Router.

**Parameters:**
- `config` (surfgeoConfig): Configuration object

**Returns:**
- Middleware function: `(request: NextRequest) => Promise<NextResponse>`

**Example:**
```typescript
import { createsurfgeoMiddleware } from '@surfgeo/node/nextjs';

export const middleware = createsurfgeoMiddleware({
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
});
```

### `withsurfgeo(handler, config)`

Wraps a Next.js API route handler for Pages Router.

**Parameters:**
- `handler` (Function): Next.js API route handler
- `config` (surfgeoConfig): Configuration object

**Returns:**
- Wrapped handler function

**Example:**
```typescript
import { withsurfgeo } from '@surfgeo/node/nextjs';

async function handler(req, res) {
  res.json({ message: 'Hello' });
}

export default withsurfgeo(handler, {
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
});
```

## Generic Tracker

### `surfgeoTracker`

Generic tracker class for any Node.js HTTP server.

#### Constructor

```typescript
new surfgeoTracker(config: surfgeoConfig)
```

**Parameters:**
- `config` (surfgeoConfig): Configuration object

#### Methods

##### `trackRequest(req: IncomingMessage, res: ServerResponse): void`

Tracks a request using Node.js HTTP objects.

**Parameters:**
- `req` (IncomingMessage): HTTP request object
- `res` (ServerResponse): HTTP response object

**Example:**
```typescript
import { surfgeoTracker } from '@surfgeo/node/generic';

const tracker = new surfgeoTracker({
  scriptKey: 'sk_your_key_here'
});

http.createServer((req, res) => {
  tracker.trackRequest(req, res);
  // ... handle request
});
```

## Types

### `surfgeoConfig`

Configuration interface for the SDK.

```typescript
interface surfgeoConfig {
  scriptKey: string;        // Required: Your surfgeo script key
  endpoint?: string;       // Optional: Custom endpoint URL
  timeout?: number;        // Optional: Request timeout (10-100ms)
  debug?: boolean;        // Optional: Enable debug logging
  enabled?: boolean;      // Optional: Enable/disable tracking
}
```

### `TrackingPayload`

Tracking payload interface.

```typescript
interface TrackingPayload {
  timestamp: number;       // Unix timestamp
  path: string;           // Request path
  method: string;         // HTTP method
  status_code?: number;   // Response status code
  user_agent: string;     // User agent string
  referrer?: string;      // Referrer URL
  headers?: Record<string, string>;  // Request headers
  request_id?: string;    // Unique request ID
  script_key?: string;    // Script key (added automatically)
  source?: string;        // Source identifier (added automatically)
}
```

### `RequestMetadata`

Request metadata interface.

```typescript
interface RequestMetadata {
  path: string;                    // Request path
  method: string;                  // HTTP method
  headers: Record<string, string | string[]>;  // Request headers
  statusCode?: number;             // Response status code
}
```

## Error Handling

The SDK is designed to never throw errors that could affect your application:

- **Network errors**: Silently ignored (logged if debug enabled)
- **Timeout errors**: Silently ignored (logged if debug enabled)
- **Invalid payload**: Silently ignored (logged if debug enabled)
- **Configuration errors**: Thrown during initialization only

## Best Practices

1. **Use environment variables** for script keys
2. **Enable debug mode** in development
3. **Disable tracking** in test environments
4. **Monitor performance** to ensure no impact
5. **Use TypeScript** for better type safety

