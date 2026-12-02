export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentType = 'CREDENTIAL_STUFFING' | 'JWT_REPLAY' | 'TOKEN_TAMPERING' | 'RATE_ANOMALY';

export interface Incident {
  id: number;
  type: IncidentType;
  severity: Severity;
  status: 'open' | 'resolved';
  sourceIp: string;
  username: string | null;
  tokenId: string | null;
  eventCount: number;
  firstSeen: string;
  lastSeen: string;
  action: string;
  summary: string;
}

export interface Block {
  kind: 'ip' | 'jti';
  value: string;
  reason: string;
  expiresAt: string;
  ttlSeconds: number;
}

export interface LiveEvent {
  id: string;
  type: 'LOGIN_SUCCESS' | 'LOGIN_FAILURE' | 'REQUEST_BLOCKED' | 'TOKEN_REJECTED';
  username: string | null;
  clientIp: string;
  at: string;
}

export interface HourBucket {
  hour: string;
  failedLogins: number;
  blocked: number;
}

export interface LoginResult {
  accessToken: string;
  expiresIn: number;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
