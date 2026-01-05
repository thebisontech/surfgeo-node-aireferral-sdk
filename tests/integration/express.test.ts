import express, { Express } from 'express';
import request from 'supertest';
import { surfgeo } from '../../src/middleware/express';

// Mock fetch
global.fetch = jest.fn();

describe('Express Integration', () => {
  let app: Express;
  let trackingSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      status: 200,
    });

    app = express();
    app.use(express.json());

    app.use(
      surfgeo({
        scriptKey: 'sk_test_key_123456789012345',
        endpoint: 'http://localhost:3001/api/track',
      })
    );

    app.get('/test', (req, res) => {
      res.status(200).json({ ok: true });
    });

    app.post('/test', (req, res) => {
      res.status(201).send('ok');
    });
  });

  test('should track GET request', async () => {
    const response = await request(app).get('/test');

    expect(response.status).toBe(200);

    // Wait for async tracking
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(global.fetch).toHaveBeenCalled();
  });

  test('should track POST request', async () => {
    const response = await request(app).post('/test');

    expect(response.status).toBe(201);

    // Wait for async tracking
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(global.fetch).toHaveBeenCalled();
  });

  test('should not block request on tracking failure', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

    const response = await request(app).get('/test');

    expect(response.status).toBe(200);
  });

  test('should capture correct path', async () => {
    await request(app).get('/test');

    await new Promise((resolve) => setTimeout(resolve, 100));

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);
    expect(body.path).toBe('/test');
  });

  test('should capture correct method', async () => {
    await request(app).post('/test');

    await new Promise((resolve) => setTimeout(resolve, 100));

    const callArgs = (global.fetch as jest.Mock).mock.calls[0];
    const body = JSON.parse(callArgs[1].body);
    expect(body.method).toBe('POST');
  });
});

