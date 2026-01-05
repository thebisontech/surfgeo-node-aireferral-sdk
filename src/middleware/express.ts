import { surfgeoClient } from '../core/client';
import { buildPayload } from '../core/payload';
import type { surfgeoConfig } from '../core/types';
import type { Request, Response, NextFunction } from 'express';

export function surfgeo(config: surfgeoConfig): (req: Request, res: Response, next: NextFunction) => void {
  const client = new surfgeoClient(config);

  return (req: Request, res: Response, next: NextFunction) => {
    // Capture request start (for response time, optional)
    const startTime = Date.now();

    // Continue request immediately
    next();

    // Hook into response finish event
    res.on('finish', () => {
      // Extract metadata
      const metadata = {
        path: req.originalUrl || req.url,
        method: req.method,
        headers: req.headers as Record<string, string | string[]>,
        statusCode: res.statusCode,
      };

      // Build and track payload
      const payload = buildPayload(metadata);
      client.track(payload);
    });
  };
}

