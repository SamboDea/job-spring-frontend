export type ExtractedCv = Record<string, unknown>;

export interface ExtractCvState {
  data: ExtractedCv | null;
  loading: boolean;
  progress: number;
  error: string | null;
}
