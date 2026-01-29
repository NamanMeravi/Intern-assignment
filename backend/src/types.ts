 
export interface SourceMessage {
  sourceId: number;
  timestamp: number;
  value: number;
  latencyMs: number;
  isError?: boolean;
}

export type ConnectionStatus = "connected" | "disconnected" | "error";

export interface SourceMetrics {
  sourceId: number;
  status: ConnectionStatus;
  messagesTotal: number;
  messagesPerMinute: number;
  avgLatencyMs: number;
  errorCount: number;
  lastMessageAt: number | null;
}

 
export interface TimeSeriesBucket {
  bucketTime: number;
  connections: number;
  messagesPerMinute: number;
  avgLatencyMs: number;
  errorRate: number;
}
