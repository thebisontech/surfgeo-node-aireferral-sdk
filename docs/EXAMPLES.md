# Examples Guide

Complete examples for using the surfgeo Node.js SDK with various frameworks.

## Express.js

### Basic Setup

```javascript
const express = require('express');
const { surfgeo } = require('@surfgeo/node');

const app = express();

// Install middleware globally
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY
}));

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.listen(3000);
```

### Route-Specific Tracking

```javascript
const express = require('express');
const { surfgeo } = require('@surfgeo/node');

const app = express();

// Track only API routes
app.use('/api', surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  debug: true
}));

app.get('/api/users', (req, res) => {
  res.json({ users: [] });
});

app.listen(3000);
```

### TypeScript Example

```typescript
import express from 'express';
import { surfgeo, surfgeoConfig } from '@surfgeo/node';

const app = express();

const config: surfgeoConfig = {
  scriptKey: process.env.surfgeo_SCRIPT_KEY!,
  debug: process.env.NODE_ENV === 'development',
  timeout: 50
};

app.use(surfgeo(config));

app.listen(3000);
```

## Next.js App Router

### Edge Middleware

Create `middleware.ts` in your project root:

```typescript
import { createsurfgeoMiddleware } from '@surfgeo/node/nextjs';

export const middleware = createsurfgeoMiddleware({
  scriptKey: process.env.surfgeo_SCRIPT_KEY!,
  debug: process.env.NODE_ENV === 'development'
});

export const config = {
  matcher: '/api/:path*'  // Track only API routes
};
```

### Track All Routes

```typescript
import { createsurfgeoMiddleware } from '@surfgeo/node/nextjs';

export const middleware = createsurfgeoMiddleware({
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
});

export const config = {
  matcher: '/(.*)'  // Track all routes
};
```

## Next.js Pages Router

### API Route Wrapper

```typescript
import type { NextApiRequest, NextApiResponse } from 'next';
import { withsurfgeo } from '@surfgeo/node/nextjs';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ message: 'Hello from Next.js' });
}

export default withsurfgeo(handler, {
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
});
```

### Multiple API Routes

```typescript
// pages/api/users.ts
import { withsurfgeo } from '@surfgeo/node/nextjs';

async function handler(req, res) {
  // Your handler logic
}

export default withsurfgeo(handler, {
  scriptKey: process.env.surfgeo_SCRIPT_KEY!
});
```

## Generic Node.js HTTP Server

### Basic HTTP Server

```javascript
const http = require('http');
const { surfgeoTracker } = require('@surfgeo/node/generic');

const tracker = new surfgeoTracker({
  scriptKey: process.env.surfgeo_SCRIPT_KEY
});

const server = http.createServer((req, res) => {
  // Track this request
  tracker.trackRequest(req, res);

  // Handle request normally
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello World');
});

server.listen(3000);
```

### HTTPS Server

```javascript
const https = require('https');
const fs = require('fs');
const { surfgeoTracker } = require('@surfgeo/node/generic');

const tracker = new surfgeoTracker({
  scriptKey: process.env.surfgeo_SCRIPT_KEY
});

const options = {
  key: fs.readFileSync('key.pem'),
  cert: fs.readFileSync('cert.pem')
};

const server = https.createServer(options, (req, res) => {
  tracker.trackRequest(req, res);
  res.writeHead(200);
  res.end('Hello World');
});

server.listen(3000);
```

## Fastify

```javascript
const fastify = require('fastify')();
const { surfgeoTracker } = require('@surfgeo/node/generic');

const tracker = new surfgeoTracker({
  scriptKey: process.env.surfgeo_SCRIPT_KEY
});

// Hook into every request
fastify.addHook('onRequest', (request, reply, done) => {
  tracker.trackRequest(request.raw, reply.raw);
  done();
});

fastify.get('/', (req, res) => {
  res.send({ hello: 'world' });
});

fastify.listen(3000);
```

## Koa

```javascript
const Koa = require('koa');
const { surfgeoTracker } = require('@surfgeo/node/generic');

const app = new Koa();
const tracker = new surfgeoTracker({
  scriptKey: process.env.surfgeo_SCRIPT_KEY
});

app.use(async (ctx, next) => {
  tracker.trackRequest(ctx.req, ctx.res);
  await next();
});

app.use(ctx => {
  ctx.body = 'Hello World';
});

app.listen(3000);
```

## Environment Variables

Create a `.env` file:

```bash
surfgeo_SCRIPT_KEY=sk_your_key_here
surfgeo_ENDPOINT=https://api.surfgeo.com/api/track
surfgeo_DEBUG=true
surfgeo_ENABLED=true
```

Load with `dotenv`:

```javascript
require('dotenv').config();

app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  debug: process.env.surfgeo_DEBUG === 'true'
}));
```

## Testing

### Disable Tracking in Tests

```javascript
const { surfgeo } = require('@surfgeo/node');

app.use(surfgeo({
  scriptKey: 'sk_test',
  enabled: process.env.NODE_ENV !== 'test'
}));
```

### Mock Tracking

```javascript
jest.mock('@surfgeo/node', () => ({
  surfgeo: jest.fn(() => (req, res, next) => next())
}));
```

## Advanced Configuration

### Custom Endpoint

```javascript
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  endpoint: 'https://custom-endpoint.com/api/track'
}));
```

### Custom Timeout

```javascript
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  timeout: 100  // 100ms timeout
}));
```

### Debug Mode

```javascript
app.use(surfgeo({
  scriptKey: process.env.surfgeo_SCRIPT_KEY,
  debug: true  // Enable console logging
}));
```

