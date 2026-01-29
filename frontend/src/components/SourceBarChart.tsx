import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Rectangle,
} from "recharts";
import type { SourceMetrics } from "../types";

interface SourceBarChartProps {
  sources: SourceMetrics[];
}

function getBarColor(status: SourceMetrics["status"]) {
  switch (status) {
    case "connected":
      return "#16a34a"; // green
    case "error":
      return "#dc2626"; // red
    case "disconnected":
    default:
      return "#9ca3af"; // gray
  }
}

export default function SourceBarChart({ sources }: SourceBarChartProps) {
  const data = sources.map((s) => ({
    sourceId: `S${s.sourceId}`,
    messagesPerMinute: s.messagesPerMinute,
    status: s.status,
  }));

  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h2 className="mb-4 text-xl font-semibold">
        Messages per Source (Last Minute)
      </h2>

      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="sourceId"
              label={{
                value: "Source",
                position: "insideBottom",
                offset: -5,
              }}
            />

            <YAxis
              label={{
                value: "Messages / Minute",
                angle: -90,
                position: "insideLeft",
              }}
            />

            <Tooltip
              formatter={(value, _, props) => [
                value,
                `Messages (${props.payload.status})`,
              ]}
            />

            <Bar
              dataKey="messagesPerMinute"
              name="Messages / Minute"
              shape={(props) => (
                <Rectangle
                  {...props}
                  fill={getBarColor(props.payload.status)}
                />
              )}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      
      <div className="mt-4 flex gap-6 text-sm">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-green-600" />
          Connected
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-red-600" />
          Error
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded bg-gray-400" />
          Disconnected
        </div>
      </div>
    </div>
  );
}
