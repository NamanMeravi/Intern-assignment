import { useEffect, useState } from "react";
import type { SourceMetrics } from "../types";

interface StatusGridProps {
  sources: SourceMetrics[];
}

function getStatusStyles(status: SourceMetrics["status"]) {
  switch (status) {
    case "connected":
      return "bg-green-100 border-green-500 text-green-800";
    case "error":
      return "bg-red-100 border-red-500 text-red-800";
    case "disconnected":
    default:
      return "bg-gray-200 border-gray-400 text-gray-600";
  }
}

export default function StatusGrid({ sources }: StatusGridProps) {
  // ✅ lazy initializer (pure render)
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <h2 className="mb-4 text-xl font-semibold">
        Source Status
      </h2>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-8">
        {sources.map((source) => {
          const lastSeenSeconds =
            source.lastMessageAt !== null
              ? Math.round((now - source.lastMessageAt) / 1000)
              : null;

          return (
            <div
              key={source.sourceId}
              className={`rounded border p-2 text-center text-sm shadow-sm ${getStatusStyles(
                source.status
              )}`}
            >
              <div className="font-bold">
                Source {source.sourceId}
              </div>

              <div className="mt-1 capitalize">
                {source.status}
              </div>

              <div className="mt-1 text-xs">
                {lastSeenSeconds !== null
                  ? `Last: ${lastSeenSeconds}s ago`
                  : "No data"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
