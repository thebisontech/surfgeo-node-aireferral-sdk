import type { surfgeoConfig, TrackingPayload } from './types';

// Default production endpoint
const DEFAULT_ENDPOINT = 'https://api.surfgeo.com/api/track';
const DEFAULT_TIMEOUT = 50;
const MAX_TIMEOUT = 100;
const MIN_TIMEOUT = 10;

export class surfgeoClient {
  private config: Required<surfgeoConfig>;
  private endpoint: string;

  constructor(config: surfgeoConfig) {
    // Validate config
    this.validateConfig(config);

    // Set defaults
    this.config = {
      scriptKey: config.scriptKey,
      endpoint: config.endpoint || DEFAULT_ENDPOINT,
      timeout: Math.min(Math.max(config.timeout || DEFAULT_TIMEOUT, MIN_TIMEOUT), MAX_TIMEOUT),
      debug: config.debug ?? false,
      enabled: config.enabled ?? true,
    };

    this.endpoint = this.config.endpoint;
  }

  validate(): boolean {
    return this.validateConfig(this.config);
  }

  async track(payload: TrackingPayload): Promise<void> {
    // Check if enabled
    if (!this.config.enabled) {
      return;
    }

    // Add script_key and source to payload
    const fullPayload: TrackingPayload = {
      ...payload,
      script_key: this.config.scriptKey,
      source: 'server',
    };

    // Fire-and-forget POST
    this.post(fullPayload).catch((err) => {
      if (this.config.debug) {
        console.error('[surfgeo] Tracking failed:', err.message);
      }
      // Never throw - silent failure
    });
  }

  private async post(payload: TrackingPayload): Promise<void> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      // Use native fetch (Node 18+) or fallback to node-fetch
      let fetchFn: typeof fetch;
      let useAbortSignal = true;
      
      if (typeof fetch !== 'undefined') {
        fetchFn = fetch;
      } else {
        // Dynamic import for node-fetch (for Node <18)
        const nodeFetch = await import('node-fetch');
        fetchFn = nodeFetch.default as any;
        // node-fetch v2 may not support AbortController properly
        // We'll rely on timeout instead
        useAbortSignal = false;
      }

      const fetchOptions: any = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'surfgeo-Node-SDK/1.0.0',
        },
        body: JSON.stringify(payload),
      };

      // Only add signal if supported
      if (useAbortSignal) {
        fetchOptions.signal = controller.signal;
      }

      const response = await fetchFn(this.endpoint, fetchOptions);

      // Don't check response status - we don't care
      // Backend always returns 200
    } catch (error: any) {
      // Timeout, network error, etc. - ignore
      if (this.config.debug) {
        console.error('[surfgeo] POST failed:', error.message || error);
      }
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private validateConfig(config: surfgeoConfig): boolean {
    // Validate scriptKey
    if (!config.scriptKey) {
      throw new Error('surfgeo: scriptKey is required');
    }

    if (typeof config.scriptKey !== 'string') {
      throw new Error('surfgeo: scriptKey must be a string');
    }

    if (!config.scriptKey.startsWith('sk_')) {
      throw new Error('surfgeo: scriptKey must start with "sk_"');
    }

    if (config.scriptKey.length < 20 || config.scriptKey.length > 50) {
      throw new Error('surfgeo: scriptKey must be between 20 and 50 characters');
    }

    if (!/^sk_[a-zA-Z0-9_]+$/.test(config.scriptKey)) {
      throw new Error('surfgeo: scriptKey must be alphanumeric (underscores allowed) after "sk_" prefix');
    }

    // Validate endpoint if provided
    if (config.endpoint !== undefined) {
      try {
        new URL(config.endpoint);
      } catch {
        throw new Error('surfgeo: endpoint must be a valid URL');
      }
    }

    // Validate timeout if provided
    if (config.timeout !== undefined) {
      if (typeof config.timeout !== 'number' || isNaN(config.timeout)) {
        throw new Error('surfgeo: timeout must be a number');
      }

      if (config.timeout < MIN_TIMEOUT || config.timeout > MAX_TIMEOUT) {
        throw new Error(`surfgeo: timeout must be between ${MIN_TIMEOUT} and ${MAX_TIMEOUT}ms`);
      }
    }

    return true;
  }
}

