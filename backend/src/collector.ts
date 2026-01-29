import WebSocket from "ws";
import { SourceMessage, SourceMetrics, TimeSeriesBucket } from "./types";

const BASE_PORT = 4000;
const TOTAL_SOURCES = 32;
const DISCONNECT_THRESHOLD_MS = 30_000;
const RECONNECT_DELAY_MS = 5_000;

/**
 * ─── SOURCE METRICS (in-memory) ───
 */
export const sources: SourceMetrics[] = Array.from(
  { length: TOTAL_SOURCES },
  (_, i) => ({
    sourceId: i + 1,
    status: "disconnected",
    messagesTotal: 0,
    messagesPerMinute: 0,
    avgLatencyMs: 0,
    errorCount: 0,
    lastMessageAt: null,
  })
);

/**
 * ─── ALERT FLAGS (computed once per minute) ───
 */
export const alerts = {
  highLatency: false,
  highErrorRate: false,
};

/**
 * ─── TEMP STORAGE (current minute only) ───
 */
const messageCounters: Record<number, number> = {};
const latencySums: Record<number, number> = {};
const latencyCounts: Record<number, number> = {};
const latencyWindow: Record<number, number[]> = {};

sources.forEach((s) => {
  messageCounters[s.sourceId] = 0;
  latencySums[s.sourceId] = 0;
  latencyCounts[s.sourceId] = 0;
  latencyWindow[s.sourceId] = [];
});

/**
 * ─── TIME SERIES (last 60 minutes) ───
 */
export const timeSeries: TimeSeriesBucket[] = [];

/**
 * ─── AUTO-RECONNECT WEBSOCKET CLIENT ───
 */
function connectToSource(source: SourceMetrics) {
  const ws = new WebSocket(
    `ws://localhost:${BASE_PORT + source.sourceId}`
  );

  ws.on("open", () => {
    source.status = "connected";
  });

  ws.on("message", (data) => {
    const msg: SourceMessage = JSON.parse(data.toString());

    source.messagesTotal++;
    source.lastMessageAt = msg.timestamp;

    messageCounters[source.sourceId]++;
    latencySums[source.sourceId] += msg.latencyMs;
    latencyCounts[source.sourceId]++;

    if (msg.isError) {
      source.errorCount++;
      source.status = "error";
    }
  });

  ws.on("close", () => {
    source.status = "disconnected";

    setTimeout(
      () => connectToSource(source),
      RECONNECT_DELAY_MS
    );
  });

  ws.on("error", () => {
    source.status = "error";
    ws.close();
  });
}

/**
 * ─── START COLLECTOR ───
 */
export function startCollector() {
  sources.forEach(connectToSource);
}

/**
 * ─── FINALIZE METRICS EVERY 60 SECONDS ───
 * This is the ONLY place metrics change
 */
setInterval(() => {
  const now = Date.now();

  sources.forEach((s) => {
    // silent disconnect detection (>30s)
    if (
      s.lastMessageAt &&
      now - s.lastMessageAt > DISCONNECT_THRESHOLD_MS
    ) {
      s.status = "disconnected";
    }

    // messages per minute
    s.messagesPerMinute = messageCounters[s.sourceId];

    // per-minute latency
    const minuteAvgLatency =
      latencyCounts[s.sourceId] === 0
        ? 0
        : latencySums[s.sourceId] /
          latencyCounts[s.sourceId];

    // rolling 5-minute latency window
    latencyWindow[s.sourceId].push(minuteAvgLatency);
    if (latencyWindow[s.sourceId].length > 5) {
      latencyWindow[s.sourceId].shift();
    }

    const window = latencyWindow[s.sourceId];
    s.avgLatencyMs =
      window.length === 0
        ? 0
        : window.reduce((sum, v) => sum + v, 0) /
          window.length;

    // reset minute counters
    messageCounters[s.sourceId] = 0;
    latencySums[s.sourceId] = 0;
    latencyCounts[s.sourceId] = 0;
  });

  // aggregate metrics
  const activeConnections = sources.filter(
    (s) => s.status === "connected"
  ).length;

  const totalMessagesPerMinute = sources.reduce(
    (sum, s) => sum + s.messagesPerMinute,
    0
  );

  const avgLatencyMs =
    sources.reduce((sum, s) => sum + s.avgLatencyMs, 0) /
    sources.length;

  const totalErrors = sources.reduce(
    (sum, s) => sum + s.errorCount,
    0
  );

  const totalMessages = sources.reduce(
    (sum, s) => sum + s.messagesTotal,
    0
  );

  const errorRate =
    totalMessages === 0
      ? 0
      : totalErrors / totalMessages;

  // alert thresholds
  alerts.highLatency = avgLatencyMs > 500;
  alerts.highErrorRate = errorRate > 0.05;

  // push time-series bucket
  timeSeries.push({
    bucketTime: now,
    connections: activeConnections,
    messagesPerMinute: totalMessagesPerMinute,
    avgLatencyMs,
    errorRate,
  });

  if (timeSeries.length > 60) {
    timeSeries.shift();
  }
}, 60_000);
