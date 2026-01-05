import { buildPayload } from '../../src/core/payload';
import type { RequestMetadata } from '../../src/core/types';

describe('buildPayload', () => {
  test('should extract path correctly', () => {
    const metadata: RequestMetadata = {
      path: '/api/users',
      method: 'GET',
      headers: {},
    };

    const payload = buildPayload(metadata);
    expect(payload.path).toBe('/api/users');
  });

  test('should extract method and uppercase it', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'post',
      headers: {},
    };

    const payload = buildPayload(metadata);
    expect(payload.method).toBe('POST');
  });

  test('should extract user-agent from headers', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {
        'user-agent': 'Mozilla/5.0',
      },
    };

    const payload = buildPayload(metadata);
    expect(payload.user_agent).toBe('Mozilla/5.0');
  });

  test('should extract referrer from headers', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {
        referer: 'https://example.com',
      },
    };

    const payload = buildPayload(metadata);
    expect(payload.referrer).toBe('https://example.com');
  });

  test('should generate timestamp', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {},
    };

    const before = Math.floor(Date.now() / 1000);
    const payload = buildPayload(metadata);
    const after = Math.floor(Date.now() / 1000);

    expect(payload.timestamp).toBeGreaterThanOrEqual(before);
    expect(payload.timestamp).toBeLessThanOrEqual(after);
  });

  test('should generate request_id', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {},
    };

    const payload = buildPayload(metadata);
    expect(payload.request_id).toBeDefined();
    expect(typeof payload.request_id).toBe('string');
    expect(payload.request_id!.length).toBeGreaterThan(0);
  });

  test('should handle missing headers gracefully', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {},
    };

    const payload = buildPayload(metadata);
    expect(payload.user_agent).toBe('Unknown');
    expect(payload.referrer).toBeUndefined();
  });

  test('should handle array header values', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {
        'user-agent': ['Mozilla/5.0', 'Chrome/1.0'],
        referer: ['https://example.com', 'https://other.com'],
      },
    };

    const payload = buildPayload(metadata);
    expect(payload.user_agent).toBe('Mozilla/5.0');
    expect(payload.referrer).toBe('https://example.com');
  });

  test('should normalize path (remove query string)', () => {
    const metadata: RequestMetadata = {
      path: '/api/users?page=1&limit=10',
      method: 'GET',
      headers: {},
    };

    const payload = buildPayload(metadata);
    expect(payload.path).toBe('/api/users');
  });

  test('should include status code if provided', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {},
      statusCode: 404,
    };

    const payload = buildPayload(metadata);
    expect(payload.status_code).toBe(404);
  });

  test('should default status code to 200', () => {
    const metadata: RequestMetadata = {
      path: '/test',
      method: 'GET',
      headers: {},
    };

    const payload = buildPayload(metadata);
    expect(payload.status_code).toBe(200);
  });
});

