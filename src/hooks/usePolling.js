import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Reusable polling hook that pauses automatically when the tab is hidden (`document.hidden`).
 * Defaults to 60s for markets/cricket; pass 600000 (10m) for weather/bullion.
 */
export function usePolling(fetcher, intervalMs = 60000, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const mountedRef = useRef(true);
  const timerRef = useRef(null);

  const runFetch = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    try {
      const result = await fetcher();
      if (!mountedRef.current) return;
      setData(result);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    mountedRef.current = true;
    runFetch(true);

    const startTimer = () => {
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        if (!document.hidden) {
          runFetch(false);
        }
      }, intervalMs);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        runFetch(false);
        startTimer();
      } else if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    startTimer();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [runFetch, intervalMs]);

  return { data, loading, error, lastUpdated, refresh: () => runFetch(false) };
}
