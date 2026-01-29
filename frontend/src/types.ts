 
export interface SourceMetrics {
  sourceId: number;
  status: "connected" | "disconnected" | "error";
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

export interface MetricsResponse {
  timestamp: number;
  summary: {
    activeConnections: number;
    totalMessagesPerMinute: number;
    avgLatencyMs: number;
    errorRatePercent: number;
  };
  alerts: {
    highLatency: boolean;
    highErrorRate: boolean;
  };
  sources: SourceMetrics[];
  timeSeries: TimeSeriesBucket[];
}
