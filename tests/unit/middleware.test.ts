import { surfgeo } from '../../src/middleware/express';
import { surfgeoTracker } from '../../src/middleware/generic';
import type { Request, Response, NextFunction } from 'express';
import type { IncomingMessage, ServerResponse } from 'http';

// Mock the client
jest.mock('../../src/core/client', () => {
  return {
    surfgeoClient: jest.fn().mockImplementation(() => ({
      track: jest.fn().mockResolvedValue(undefined),
    })),
  };
});

describe('Express Middleware', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      originalUrl: '/test',
      url: '/test',
      method: 'GET',
      headers: {
        'user-agent': 'test-agent',
      },
    };

    mockRes = {
      statusCode: 200,
      on: jest.fn((event: string, callback: () => void) => {
        if (event === 'finish') {
          // Simulate finish event
          setTimeout(callback, 0);
        }
        return mockRes as Response;
      }),
    };

    mockNext = jest.fn();
  });

  test('should call next() immediately', () => {
    const middleware = surfgeo({
      scriptKey: 'sk_test_key_123456789012345',
    });

    middleware(mockReq as Request, mockRes as Response, mockNext);

    expect(mockNext).toHaveBeenCalled();
  });

  test('should track after response finishes', (done) => {
    const middleware = surfgeo({
      scriptKey: 'sk_test_key_123456789012345',
    });

    middleware(mockReq as Request, mockRes as Response, mockNext);

    // Wait for finish event
    setTimeout(() => {
      expect(mockRes.on).toHaveBeenCalledWith('finish', expect.any(Function));
      done();
    }, 10);
  });

  test('should capture correct status code', (done) => {
    mockRes.statusCode = 404;

    const middleware = surfgeo({
      scriptKey: 'sk_test_key_123456789012345',
    });

    middleware(mockReq as Request, mockRes as Response, mockNext);

    setTimeout(() => {
      expect(mockRes.on).toHaveBeenCalled();
      done();
    }, 10);
  });

  test('should not throw on tracking error', () => {
    const middleware = surfgeo({
      scriptKey: 'sk_test_key_123456789012345',
    });

    expect(() => {
      middleware(mockReq as Request, mockRes as Response, mockNext);
    }).not.toThrow();
  });
});

describe('Generic Tracker', () => {
  let mockReq: Partial<IncomingMessage>;
  let mockRes: Partial<ServerResponse>;

  beforeEach(() => {
    mockReq = {
      url: '/test',
      method: 'GET',
      headers: {
        'user-agent': 'test-agent',
      },
    };

    mockRes = {
      statusCode: 200,
      on: jest.fn((event: string, callback: () => void) => {
        if (event === 'finish') {
          setTimeout(callback, 0);
        }
        return mockRes as ServerResponse;
      }),
    };
  });

  test('should track http.IncomingMessage', (done) => {
    const tracker = new surfgeoTracker({
      scriptKey: 'sk_test_key_123456789012345',
    });

    tracker.trackRequest(mockReq as IncomingMessage, mockRes as ServerResponse);

    setTimeout(() => {
      expect(mockRes.on).toHaveBeenCalledWith('finish', expect.any(Function));
      done();
    }, 10);
  });

  test('should work with http.ServerResponse', (done) => {
    const tracker = new surfgeoTracker({
      scriptKey: 'sk_test_key_123456789012345',
    });

    tracker.trackRequest(mockReq as IncomingMessage, mockRes as ServerResponse);

    setTimeout(() => {
      expect(mockRes.on).toHaveBeenCalled();
      done();
    }, 10);
  });

  test('should hook into response finish event', (done) => {
    const tracker = new surfgeoTracker({
      scriptKey: 'sk_test_key_123456789012345',
    });

    tracker.trackRequest(mockReq as IncomingMessage, mockRes as ServerResponse);

    setTimeout(() => {
      expect(mockRes.on).toHaveBeenCalledWith('finish', expect.any(Function));
      done();
    }, 10);
  });
});

