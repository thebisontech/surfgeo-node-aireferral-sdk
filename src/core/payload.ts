import type { RequestMetadata, TrackingPayload } from './types';

export function buildPayload(metadata: RequestMetadata): TrackingPayload {
  return {
    timestamp: Math.floor(Date.now() / 1000),
    path: normalizePath(metadata.path),
    method: metadata.method.toUpperCase(),
    status_code: metadata.statusCode || 200,
    user_agent: extractUserAgent(metadata.headers),
    referrer: extractReferrer(metadata.headers),
    request_id: generateRequestId(),
  };
}

function normalizePath(path: string): string {
  try {
    // Remove query string
    const url = new URL(path, 'http://dummy');
    return url.pathname;
  } catch {
    // If URL parsing fails, return path as-is
    return path.split('?')[0];
  }
}

function extractUserAgent(headers: Record<string, any>): string {
  const ua = headers['user-agent'] || headers['User-Agent'];
  if (Array.isArray(ua)) {
    return ua[0] || 'Unknown';
  }
  return ua || 'Unknown';
}

function extractReferrer(headers: Record<string, any>): string | undefined {
  const ref = headers['referer'] || headers['Referer'] || headers['referrer'] || headers['Referrer'];
  if (Array.isArray(ref)) {
    return ref[0];
  }
  return ref;
}

function generateRequestId(): string {
  // Use crypto.randomUUID() if available (Node 16.7+), otherwise fallback
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  
  // Fallback UUID v4 implementation
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

