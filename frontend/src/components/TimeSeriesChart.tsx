import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import type { TimeSeriesBucket } from "../types";

interface TimeSeriesChartProps {
  data: TimeSeriesBucket[];
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${d.getMinutes()}:${d
    .getSeconds()
    .toString()
    .padStart(2, "0")}`;
}

export default function TimeSeriesChart({
  data,
}: TimeSeriesChartProps) {
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-4 text-xl font-semibold">
        System Metrics (Last 60 Minutes)
      </h2>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 30, left: 20, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" />

            
            <XAxis
              dataKey="bucketTime"
              tickFormatter={(v) => formatTime(Number(v))}
              label={{
                value: "Time (MM:SS)",
                position: "insideBottom",
                offset: -20,
              }}
            />

            
            <YAxis
              label={{
                value: "Count / Latency (ms)",
                angle: -90,
                position: "insideLeft",
              }}
            />

            <Tooltip
              labelFormatter={(v) => formatTime(Number(v))}
            />

            <Line
              type="monotone"
              dataKey="messagesPerMinute"
              stroke="#2563eb"
              strokeWidth={2}
              dot={false}
              name="Messages / Minute"
            />

            <Line
              type="monotone"
              dataKey="avgLatencyMs"
              stroke="#dc2626"
              strokeWidth={2}
              dot={false}
              name="Avg Latency (ms)"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
