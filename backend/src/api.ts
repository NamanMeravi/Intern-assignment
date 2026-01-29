// src/api.ts
import express from "express";
import cors from "cors";
import { sources, timeSeries,alerts} from "./collector";

const app = express();
app.use(cors());

app.get("/api/metrics", (req, res) => {
  const activeConnections = sources.filter(
    (s) => s.status === "connected"
  ).length;

  res.json({
    timestamp: Date.now(),
    summary: {
      activeConnections,
      totalMessagesPerMinute: sources.reduce(
        (sum, s) => sum + s.messagesPerMinute,
        0
      ),
      avgLatencyMs:
        sources.reduce((sum, s) => sum + s.avgLatencyMs, 0) /
        sources.length,
      errorRatePercent:
        (sources.reduce((sum, s) => sum + s.errorCount, 0) /
          Math.max(
            1,
            sources.reduce((sum, s) => sum + s.messagesTotal, 0)
          )) *
        100
    },
    alerts,
    sources,
    timeSeries
  });
});

export function startApi() {
  app.listen(3000, () =>
    console.log("🚀 API running on http://localhost:3000")
  );
}
