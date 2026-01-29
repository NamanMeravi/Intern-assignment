import { useEffect, useState } from "react";
import type { MetricsResponse } from "../types";

const API_URL = "http://localhost:3000/api/metrics";

export function useMetrics() {
  const [data, setData] = useState<MetricsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchMetrics = async () => {
      try {
        const res = await fetch(API_URL);
        const json = (await res.json()) as MetricsResponse;
        if (isMounted) {
          setData(json);
          setLoading(false);
        }
      } catch (err) {
        console.error("Failed to fetch metrics", err);
      }
    };

    fetchMetrics();
    const interval = setInterval(fetchMetrics, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return { data, loading };
}
