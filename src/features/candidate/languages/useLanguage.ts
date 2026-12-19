import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import useCandidate from "@/src/features/candidate/useCandidate";
import {
  reqGetLanguageByCandidateId,
  reqCreateLanguage,
  reqCreateLanguages,
  reqUpdateLanguage,
  reqDeleteLanguage,
} from "./request";
import { setList, setLoading } from "./slice";
import { toPayload, type LanguageItem } from "./mappers";
import type { LanguagePayload } from "./types";
import Swal from "sweetalert2";

type ErrorResponse = {
  error?: {
    description?: string | Array<{ reason?: string }>;
  };
};

const errorMessage = (err: unknown) => {
  if (axios.isAxiosError<ErrorResponse>(err)) {
    const d = err.response?.data?.error?.description;
    if (typeof d === "string") return d;
    if (Array.isArray(d) && d[0]?.reason) return d[0].reason;
    return err.message;
  }
  return err instanceof Error ? err.message : "Something went wrong";
};

const useLanguage = () => {
  const dispatch = useAppDispatch();
  const { getCandidateById } = useCandidate();
  const { list, loading } = useAppSelector((state) => state.language);

  const getLanguageByCandidateId = (candidateId: number) => {
    dispatch(setLoading(true));
    return reqGetLanguageByCandidateId(candidateId)
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to get language by candidate id", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createLanguage = (payload: LanguagePayload) => {
    dispatch(setLoading(true));
    return reqCreateLanguage(payload)
      .then(async (res) => {
        await getCandidateById(payload.candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to create language", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createLanguages = (payload: LanguagePayload[]) => {
    dispatch(setLoading(true));
    return reqCreateLanguages(payload)
      .then((res) => res.data)
      .catch((err: unknown) => {
        console.error("Failed to create languages", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const updateLanguage = (
    candidateId: number,
    languageId: string,
    payload: LanguagePayload
  ) => {
    dispatch(setLoading(true));
    return reqUpdateLanguage(candidateId, languageId, payload)
      .then(async (res) => {
        await getCandidateById(candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to update language", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteLanguage = (candidateId: number, languageId: string) => {
    dispatch(setLoading(true));
    return reqDeleteLanguage(candidateId, languageId)
      .then(async (res) => {
        await getCandidateById(candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to delete language", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const saveLanguages = async (candidateId: number, items: LanguageItem[]) => {
    if (items.length === 0) return [];
    dispatch(setLoading(true));
    try {
      return await Promise.all(
        items.map((item) => {
          const payload = toPayload(item, candidateId);
          return item.languageId != null
            ? reqUpdateLanguage(candidateId, item.languageId, payload).then(
                (res) => res.data
              )
            : reqCreateLanguage(payload).then((res) => res.data);
        })
      );
    } catch (err: unknown) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage(err),
      });
      throw err;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    list,
    loading,
    getLanguageByCandidateId,
    createLanguage,
    createLanguages,
    updateLanguage,
    deleteLanguage,
    saveLanguages,
  };
};

export default useLanguage;
