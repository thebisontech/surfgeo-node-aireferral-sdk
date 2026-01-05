// Core client
export { surfgeoClient } from './core/client';

// Middleware
export { surfgeo } from './middleware/express';
export { createsurfgeoMiddleware, withsurfgeo } from './middleware/nextjs';
export { surfgeoTracker } from './middleware/generic';

// Types
export type {
  surfgeoConfig,
  TrackingPayload,
  RequestMetadata,
} from './core/types';

// Version
export const VERSION = '1.0.0';

