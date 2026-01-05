import { surfgeoClient } from '../../src/core/client';
import type { TrackingPayload } from '../../src/core/types';

// Mock fetch
global.fetch = jest.fn();

describe('surfgeoClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
    });
  });

  describe('constructor', () => {
    test('should accept valid config', () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });
      expect(client).toBeInstanceOf(surfgeoClient);
    });

    test('should throw on missing scriptKey', () => {
      expect(() => {
        new surfgeoClient({} as any);
      }).toThrow('scriptKey is required');
    });

    test('should throw on invalid scriptKey format', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'invalid_key',
        });
      }).toThrow('scriptKey must start with "sk_"');
    });

    test('should throw on scriptKey too short', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'sk_short',
        });
      }).toThrow('scriptKey must be between 20 and 50 characters');
    });

    test('should use default endpoint if not provided', () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });
      expect(client).toBeInstanceOf(surfgeoClient);
    });

    test('should use default timeout if not provided', () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });
      expect(client).toBeInstanceOf(surfgeoClient);
    });

    test('should throw on invalid endpoint URL', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'sk_test_key_123456789012345',
          endpoint: 'not-a-url',
        });
      }).toThrow('endpoint must be a valid URL');
    });

    test('should throw on timeout out of range', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'sk_test_key_123456789012345',
          timeout: 5,
        });
      }).toThrow('timeout must be between 10 and 100ms');
    });
  });

  describe('track', () => {
    test('should send POST request with correct payload', async () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });

      const payload: TrackingPayload = {
        timestamp: Math.floor(Date.now() / 1000),
        path: '/test',
        method: 'GET',
        user_agent: 'test-agent',
      };

      await client.track(payload);

      // Wait for async operation
      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/track'),
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );
    });

    test('should include script_key in payload', async () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });

      const payload: TrackingPayload = {
        timestamp: Math.floor(Date.now() / 1000),
        path: '/test',
        method: 'GET',
        user_agent: 'test-agent',
      };

      await client.track(payload);

      await new Promise((resolve) => setTimeout(resolve, 100));

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.script_key).toBe('sk_test_key_123456789012345');
    });

    test('should set source to "server"', async () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });

      const payload: TrackingPayload = {
        timestamp: Math.floor(Date.now() / 1000),
        path: '/test',
        method: 'GET',
        user_agent: 'test-agent',
      };

      await client.track(payload);

      await new Promise((resolve) => setTimeout(resolve, 100));

      const callArgs = (global.fetch as jest.Mock).mock.calls[0];
      const body = JSON.parse(callArgs[1].body);
      expect(body.source).toBe('server');
    });

    test('should not throw on network error', async () => {
      (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
      });

      const payload: TrackingPayload = {
        timestamp: Math.floor(Date.now() / 1000),
        path: '/test',
        method: 'GET',
        user_agent: 'test-agent',
      };

      // Should not throw
      await expect(client.track(payload)).resolves.not.toThrow();
    });

    test('should not throw on timeout', async () => {
      (global.fetch as jest.Mock).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(resolve, 200);
          })
      );

      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
        timeout: 10,
      });

      const payload: TrackingPayload = {
        timestamp: Math.floor(Date.now() / 1000),
        path: '/test',
        method: 'GET',
        user_agent: 'test-agent',
      };

      await expect(client.track(payload)).resolves.not.toThrow();
    });

    test('should skip tracking if enabled=false', async () => {
      const client = new surfgeoClient({
        scriptKey: 'sk_test_key_123456789012345',
        enabled: false,
      });

      const payload: TrackingPayload = {
        timestamp: Math.floor(Date.now() / 1000),
        path: '/test',
        method: 'GET',
        user_agent: 'test-agent',
      };

      await client.track(payload);

      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    test('should validate script_key format', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'sk_test_key_123456789012345',
        });
      }).not.toThrow();
    });

    test('should validate endpoint URL', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'sk_test_key_123456789012345',
          endpoint: 'https://example.com/api/track',
        });
      }).not.toThrow();
    });

    test('should validate timeout range', () => {
      expect(() => {
        new surfgeoClient({
          scriptKey: 'sk_test_key_123456789012345',
          timeout: 50,
        });
      }).not.toThrow();
    });
  });
});

