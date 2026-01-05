export interface surfgeoConfig {
  scriptKey: string;
  endpoint?: string;
  timeout?: number;
  debug?: boolean;
  enabled?: boolean;
}

export interface TrackingPayload {
  timestamp: number;
  path: string;
  method: string;
  status_code?: number;
  user_agent: string;
  referrer?: string;
  headers?: Record<string, string>;
  request_id?: string;
  script_key?: string;
  source?: string;
}

export interface RequestMetadata {
  path: string;
  method: string;
  headers: Record<string, string | string[]>;
  statusCode?: number;
}

