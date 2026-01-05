import { surfgeoClient } from '../core/client';
import { buildPayload } from '../core/payload';
import type { surfgeoConfig } from '../core/types';
import type { IncomingMessage, ServerResponse } from 'http';

export class surfgeoTracker {
  private client: surfgeoClient;

  constructor(config: surfgeoConfig) {
    this.client = new surfgeoClient(config);
  }

  trackRequest(req: IncomingMessage, res: ServerResponse): void {
    // Hook into response finish
    res.on('finish', () => {
      const metadata = {
        path: req.url || '/',
        method: req.method || 'GET',
        headers: req.headers as Record<string, string | string[]>,
        statusCode: res.statusCode,
      };

      const payload = buildPayload(metadata);
      this.client.track(payload);
    });
  }
}

