interface AlertBannerProps {
  alerts: {
    highLatency: boolean;
    highErrorRate: boolean;
  };
}

export default function AlertBanner({ alerts }: AlertBannerProps) {
  if (!alerts.highLatency && !alerts.highErrorRate) {
    return null;
  }

  return (
    <div className="mb-6 rounded-lg border border-red-300 bg-red-50 p-4 text-red-800">
      <div className="flex items-start gap-3">
        <span className="text-xl">🚨</span>

        <div>
          <h2 className="text-lg font-semibold">System Alert</h2>

          <ul className="mt-1 list-disc pl-5 text-sm">
            {alerts.highLatency && (
              <li>High latency detected (avg latency &gt; 500ms)</li>
            )}
            {alerts.highErrorRate && (
              <li>Error rate exceeded safe threshold (&gt; 5%)</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
