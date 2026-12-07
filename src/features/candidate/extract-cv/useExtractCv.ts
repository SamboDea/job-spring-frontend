"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { ReqExtractCV } from "./request";
import { ExtractedCv } from "./type";

const MIN_VISIBLE_MS = 800;

export default function useExtractCv() {
  const [data, setData] = useState<ExtractedCv | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    setData(null);
    setError(null);
    setProgress(0);
    setLoading(false);
  }, []);

  const extract = useCallback(async (file: File) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const startedAt = Date.now();

    setLoading(true);
    setProgress(0);
    setError(null);
    setData(null);

    try {
      const res = await ReqExtractCV(file, controller.signal, setProgress);

      // Keep the bar visible even when the backend answers instantly
      const remaining = MIN_VISIBLE_MS - (Date.now() - startedAt);
      if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));
      if (controller.signal.aborted) return null;

      setData(res.data);
      return res.data;
    } catch (err) {
      if (axios.isCancel(err)) return null;

      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : "Could not read your CV. Please try again.";
      setError(message);
      return null;
    } finally {
      if (controllerRef.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { extract, reset, data, loading, progress, error };
}
