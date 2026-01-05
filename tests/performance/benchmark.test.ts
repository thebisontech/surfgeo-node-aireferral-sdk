import { surfgeoClient } from '../../src/core/client';
import type { TrackingPayload } from '../../src/core/types';

// Mock fetch
global.fetch = jest.fn();

describe('Performance Benchmarks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
    });
  });

  test('tracking should complete under 5ms', async () => {
    const client = new surfgeoClient({
      scriptKey: 'sk_test_key_123456789012345',
      timeout: 50,
    });

    const payload: TrackingPayload = {
      timestamp: Math.floor(Date.now() / 1000),
      path: '/test',
      method: 'GET',
      user_agent: 'test',
    };

    const start = performance.now();
    await client.track(payload);
    const end = performance.now();

    // Track method should return immediately (fire-and-forget)
    expect(end - start).toBeLessThan(5);
  });

  test('middleware overhead should be negligible', async () => {
    const { surfgeo } = require('../../src/middleware/express');
    const express = require('express');

    const app = express();
    app.use(
      surfgeo({
        scriptKey: 'sk_test_key_123456789012345',
      })
    );

    app.get('/test', (req: any, res: any) => {
      res.send('ok');
    });

    const start = performance.now();
    // Simulate request
    const mockReq = {
      originalUrl: '/test',
      url: '/test',
      method: 'GET',
      headers: { 'user-agent': 'test' },
    };
    const mockRes: any = {
      statusCode: 200,
      on: jest.fn((event: string, callback: () => void): any => {
        if (event === 'finish') {
          setTimeout(callback, 0);
        }
        return mockRes;
      }),
    };
    const mockNext = jest.fn();

    const middleware = surfgeo({
      scriptKey: 'sk_test_key_123456789012345',
    });

    middleware(mockReq as any, mockRes as any, mockNext);
    const end = performance.now();

    // Middleware should add minimal overhead
    expect(end - start).toBeLessThan(1);
    expect(mockNext).toHaveBeenCalled();
  });
});

