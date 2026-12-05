"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "./format";

// Runs an async loader when `deps` change and keeps the latest result.
// A slower, older request can never overwrite a newer one.
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const latest = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const run = useCallback(async () => {
    const ticket = ++latest.current;
    setLoading(true);
    try {
      const result = await loaderRef.current();
      if (ticket !== latest.current) return;
      setData(result);
      setError(null);
    } catch (err) {
      if (ticket !== latest.current) return;
      setError(errorMessage(err));
    } finally {
      if (ticket === latest.current) setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void run(), deps);

  return { data, error, loading, reload: run, setData };
}
