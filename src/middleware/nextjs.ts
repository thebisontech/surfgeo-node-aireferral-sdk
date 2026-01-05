import { surfgeoClient } from '../core/client';
import { buildPayload } from '../core/payload';
import type { surfgeoConfig } from '../core/types';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Edge Middleware for Next.js App Router
 */
export function createsurfgeoMiddleware(config: surfgeoConfig) {
  const client = new surfgeoClient(config);

  return async function middleware(request: NextRequest): Promise<NextResponse> {
    // Continue request
    const response = NextResponse.next();

    // Track after response (non-blocking)
    // Note: Edge middleware has limitations
    const metadata = {
      path: request.nextUrl.pathname,
      method: request.method,
      headers: Object.fromEntries(request.headers) as Record<string, string | string[]>,
      statusCode: response.status,
    };

    const payload = buildPayload(metadata);

    // Fire-and-forget (edge runtime compatible)
    client.track(payload).catch(() => {
      // Silent failure
    });

    return response;
  };
}

/**
 * API Route Wrapper for Next.js Pages Router
 */
export function withsurfgeo(
  handler: (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void,
  config: surfgeoConfig
) {
  const client = new surfgeoClient(config);

  return async (req: NextApiRequest, res: NextApiResponse) => {
    // Run original handler
    await handler(req, res);

    // Track after handler completes
    const metadata = {
      path: req.url || '/',
      method: req.method || 'GET',
      headers: req.headers as Record<string, string | string[]>,
      statusCode: res.statusCode,
    };

    const payload = buildPayload(metadata);
    client.track(payload);
  };
}

