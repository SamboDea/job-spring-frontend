import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import useCandidate from "@/src/features/candidate/useCandidate";
import {
  reqCreateReference,
  reqDeleteReference,
  reqGetAllReference,
  reqGetReferenceByCandidateId,
  reqGetReferenceById,
  reqUpdateReference,
} from "./request";
import { setLoading, setList } from "./slice";
import { toPayload, type ReferenceItem } from "./mappers";
import type { ReferencePayload } from "./types";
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

const useReference = () => {
  const dispatch = useAppDispatch();
  const { current: candidate, getCandidateById } = useCandidate();
  const { list, loading } = useAppSelector((state) => state.reference);

  const getReference = () => {
    dispatch(setLoading(true));
    return reqGetAllReference()
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to get all reference", err);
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

  const getReferenceByCandidateId = (candidateId: number) => {
    dispatch(setLoading(true));
    return reqGetReferenceByCandidateId(candidateId)
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to get reference by candidate id", err);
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

  const getReferenceById = (referenceId: number) => {
    dispatch(setLoading(true));
    return reqGetReferenceById(referenceId)
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to get reference by id", err);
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

  const createReference = (candidateId: number, payload: ReferencePayload) => {
    dispatch(setLoading(true));
    return reqCreateReference(candidateId, payload)
      .then(async (res) => {
        dispatch(setList(res.data));
        await getCandidateById(candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to create reference", err);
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

  const updateReference = (
    referenceId: number,
    payload: ReferencePayload,
    candidateId?: number
  ) => {
    dispatch(setLoading(true));
    return reqUpdateReference(referenceId, payload)
      .then(async (res) => {
        const targetCandidateId = candidateId ?? payload.candidateId;
        if (targetCandidateId) {
          await getCandidateById(targetCandidateId);
        }
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to update reference", err);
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

  const deleteReference = (referenceId: number, candidateId?: number) => {
    dispatch(setLoading(true));
    return reqDeleteReference(referenceId)
      .then(async (res) => {
        if (candidateId) {
          await getCandidateById(candidateId);
        }
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to delete reference", err);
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

  const saveReferences = async (
    candidateId: number,
    items: ReferenceItem[]
  ) => {
    if (items.length === 0) return [];
    dispatch(setLoading(true));
    try {
      return await Promise.all(
        items.map((item) => {
          const payload = toPayload(
            item,
            candidateId,
            candidate?.userId ?? String(candidateId)
          );
          return item.referenceId != null
            ? reqUpdateReference(item.referenceId, payload).then(
                (res) => res.data
              )
            : reqCreateReference(candidateId, payload).then((res) => res.data);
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
    getReference,
    getReferenceByCandidateId,
    getReferenceById,
    createReference,
    updateReference,
    deleteReference,
    saveReferences,
  };
};

export default useReference;
