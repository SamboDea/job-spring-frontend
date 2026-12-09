import axios from "axios";
import { ExtractedCv } from "@/src/features/candidate/extract-cv/type";

export const ReqExtractCV = (
  file: File,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post<ExtractedCv>("/extract-edf", formData, {
    signal,
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded * 100) / e.total));
    },
  });
};
