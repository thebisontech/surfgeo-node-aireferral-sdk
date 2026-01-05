import { createMocks } from 'node-mocks-http';
import { withsurfgeo } from '../../src/middleware/nextjs';
import type { NextApiRequest, NextApiResponse } from 'next';

// Mock fetch
global.fetch = jest.fn();

describe('Next.js Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
    });
  });

  test('should wrap API handler correctly', async () => {
    const handler = async (req: NextApiRequest, res: NextApiResponse) => {
      res.status(200).json({ ok: true });
    };

    const wrapped = withsurfgeo(handler, {
      scriptKey: 'sk_test_key_123456789012345',
    });

    const { req, res } = createMocks({
      method: 'GET',
      url: '/api/test',
    });

    await wrapped(req as unknown as NextApiRequest, res as unknown as NextApiResponse);

    expect(res._getStatusCode()).toBe(200);

    // Wait for async tracking
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(global.fetch).toHaveBeenCalled();
  });

  test('should track request metadata', async () => {
    const handler = async (req: NextApiRequest, res: NextApiResponse) => {
      res.status(201).send('Created');
    };

    const wrapped = withsurfgeo(handler, {
      scriptKey: 'sk_test_key_123456789012345',
    });

    const { req, res } = createMocks({
      method: 'POST',
      url: '/api/users',
      headers: {
        'user-agent': 'test-agent',
      },
    });

    await wrapped(req as unknown as NextApiRequest, res as unknown as NextApiResponse);

    await new Promise((resolve) => setTimeout(resolve, 100));

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);
    expect(body.method).toBe('POST');
    expect(body.path).toBe('/api/users');
  });
});

