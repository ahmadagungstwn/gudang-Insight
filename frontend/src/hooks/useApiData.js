import { startTransition, useEffect, useRef, useState } from "react";
import { api } from "../lib/api";

export function useApiData(path) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    load();

    return () => {
      mountedRef.current = false;
    };
  }, [path]);

  async function load() {
    setIsLoading(true);
    setError("");

    try {
      const response = await api.get(path);
      if (!mountedRef.current) {
        return;
      }

      startTransition(() => {
        setData(response);
      });
    } catch (requestError) {
      if (!mountedRef.current) {
        return;
      }

      setError(requestError.message);
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }

  return {
    data,
    isLoading,
    error,
    refresh: load,
    setData,
  };
}
