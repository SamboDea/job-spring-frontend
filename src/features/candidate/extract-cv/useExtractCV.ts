"use client";

import { useCallback, useEffect, useRef } from "react";
import axios from "axios";
import { ReqExtractCV } from "@/src/features/candidate/extract-cv/request";
import {
  extractStart,
  setProgress,
  extractSuccess,
  extractFailure,
  resetExtract,
} from "@/src/features/candidate/extract-cv/slice";
import { ExtractedCv } from "@/src/features/candidate/extract-cv/type";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";

export default function useExtractCV() {
  const dispatch = useAppDispatch();
  const { data, loading, progress, error } = useAppSelector(
    (state) => state.extractCv,
  );
  const controllerRef = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    controllerRef.current?.abort();
    dispatch(resetExtract());
  }, [dispatch]);

  const extract = useCallback(
    async (file: File): Promise<ExtractedCv | null> => {
      controllerRef.current?.abort();
      const controller = new AbortController();
      controllerRef.current = controller;

      dispatch(extractStart());

      try {
        const res = await ReqExtractCV(file, controller.signal, (p) =>
          dispatch(setProgress(p)),
        );

        if (controller.signal.aborted) return null;

        dispatch(extractSuccess(res.data));
        return res.data;
      } catch (err) {
        if (axios.isCancel(err)) return null;

        const message =
          axios.isAxiosError(err) && err.response?.data?.message
            ? err.response.data.message
            : "Could not read your CV. Please try again.";
        dispatch(extractFailure(message));
        return null;
      }
    },
    [dispatch],
  );

  useEffect(() => () => controllerRef.current?.abort(), []);

  return { extract, reset, data, loading, progress, error };
}
