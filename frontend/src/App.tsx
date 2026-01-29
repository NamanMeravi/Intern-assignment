import MetricCard from "./components/MetricCard";
import StatusGrid from "./components/StatusGrid";
import TimeSeriesChart from "./components/TimeSeriesChart";
import AlertBanner from "./components/AlertBanner";
import { useMetrics } from "./hooks/useMetrics";
import SourceBarChart from "./components/SourceBarChart";


function App() {
  const { data, loading } = useMetrics();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center text-xl">
        Loading metrics...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex h-screen items-center justify-center">
        No data available
      </div>
    );
  }

  const { summary, alerts, sources, timeSeries } = data;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="mb-4 text-3xl font-bold text-gray-900">
        WebSocket Observatory
      </h1>

      {/* 🚨 ALERT BANNER */}
      <AlertBanner alerts={alerts} />

      {/* SUMMARY CARDS */}
      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Active Connections"
          value={summary.activeConnections}
        />
        <MetricCard
          title="Messages / Minute"
          value={summary.totalMessagesPerMinute}
        />
        <MetricCard
          title="Avg Latency"
          value={`${summary.avgLatencyMs.toFixed(1)} ms`}
          variant={alerts.highLatency ? "danger" : "normal"}
        />
        <MetricCard
          title="Error Rate"
          value={`${summary.errorRatePercent.toFixed(2)} %`}
          variant={alerts.highErrorRate ? "danger" : "normal"}
        />
      </div>
      {/* PER-SOURCE BAR CHART */}
<div className="mb-10">
  <SourceBarChart sources={sources} />
</div>


      {/* CHART */}
      <div className="mb-10">
        <TimeSeriesChart data={timeSeries} />
      </div>

      {/* STATUS GRID */}
      <div className="rounded-lg bg-white p-4 shadow">
        <StatusGrid sources={sources} />
      </div>
    </div>
  );
}

export default App;
