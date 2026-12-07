import axios from "axios";
import { ExtractedCv } from "./type";

export const ReqExtractCV = (
  file: File,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
) => {
  const formData = new FormData();
  formData.append("file", file);

  return axios.post<ExtractedCv>(`http://localhost:9090/api/v1/extract-edf`, formData, {
    signal,
    onUploadProgress: (e) => {
      if (e.total) onProgress?.(Math.round((e.loaded * 100) / e.total));
    },
  });
};
