import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { getErrorMessage } from "../lib/format";

/**
 * GET a path and track its loading / error state.
 * Requests are cancelled when the path changes or the component unmounts, so a
 * slow response can never overwrite a newer one.
 */
export function useApi(path, errorMessage = "Something went wrong. Please try again.") {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ key: null, data: null, error: "" });
  const key = `${path}#${attempt}`;

  useEffect(() => {
    const controller = new AbortController();
    api
      .get(path, { signal: controller.signal })
      .then((response) => setResult({ key, data: response.data, error: "" }))
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error(`GET ${path} failed:`, err);
        setResult({ key, data: null, error: getErrorMessage(err, errorMessage) });
      });
    return () => controller.abort();
  }, [path, key, errorMessage]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  const updateData = useCallback(
    (updater) => setResult((prev) => ({ ...prev, data: updater(prev.data) })),
    []
  );

  const loading = result.key !== key;
  return {
    data: loading ? null : result.data,
    error: loading ? "" : result.error,
    loading,
    reload,
    updateData,
  };
}
