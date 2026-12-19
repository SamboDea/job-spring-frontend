import { useDispatch } from "react-redux";
import { useAppSelector } from "@/src/redux/hooks";
import useCandidate from "@/src/features/candidate/useCandidate";
import {
  reqCreateWorkExperience,
  reqCreateWorkExperiences,
  reqGetWorkExperiences,
  reqGetWorkExperienceById,
  reqGetWorkExperiencesByCandidateId,
  reqUpdateWorkExperience,
  reqDeleteWorkExperience,
} from "./request";
import {
  setList,
  setCurrent,
  setLoading,
  addToList,
  removeFromList,
  updateInList,
} from "./slice";
import { toPayload, type WorkExperienceItem } from "./mappers";
import type { WorkExperiencePayload } from "./types";
import Swal from "sweetalert2";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

const useWorkExperience = () => {
  const dispatch = useDispatch();
  const { current: candidate, getCandidateById } = useCandidate();
  const { list, current, loading } = useAppSelector(
    (state) => state.workExperience
  );

  const createWorkExperience = (payload: WorkExperiencePayload) => {
    dispatch(setLoading(true));
    return reqCreateWorkExperience(payload)
      .then(async (res) => {
        dispatch(addToList(res.data));
        await getCandidateById(payload.candidateId);
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to create work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createWorkExperiences = (payloads: WorkExperiencePayload[]) => {
    dispatch(setLoading(true));
    return reqCreateWorkExperiences(payloads)
      .then((res) => {
        res.data.forEach((item) => dispatch(addToList(item)));
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to create work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getWorkExperiences = () => {
    dispatch(setLoading(true));
    return reqGetWorkExperiences()
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to get work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getWorkExperienceById = (id: number) => {
    dispatch(setLoading(true));
    return reqGetWorkExperienceById(id)
      .then((res) => {
        dispatch(setCurrent(res.data));
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to get work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getWorkExperiencesByCandidateId = (candidateId: number) => {
    dispatch(setLoading(true));
    return reqGetWorkExperiencesByCandidateId(candidateId)
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to get work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const updateWorkExperience = (
    id: number,
    payload: Partial<WorkExperiencePayload>,
    candidateId?: number
  ) => {
    dispatch(setLoading(true));
    return reqUpdateWorkExperience(id, payload)
      .then(async (res) => {
        dispatch(updateInList(res.data));
        const targetCandidateId = candidateId ?? payload.candidateId;
        if (targetCandidateId) {
          await getCandidateById(targetCandidateId);
        }
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to update work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteWorkExperience = (id: number, candidateId?: number) => {
    dispatch(setLoading(true));
    return reqDeleteWorkExperience(id)
      .then(async () => {
        dispatch(removeFromList(id));
        if (candidateId) {
          await getCandidateById(candidateId);
        }
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to delete work experience",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const saveWorkExperiences = async (
    candidateId: number,
    items: WorkExperienceItem[]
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
          return item.workExperienceId != null
            ? reqUpdateWorkExperience(item.workExperienceId, payload).then(
                (res) => res.data
              )
            : reqCreateWorkExperience(payload).then((res) => res.data);
        })
      );
    } catch (error: unknown) {
      Swal.fire({
        title: "Failed to save work experiences",
        text: errorMessage(error),
        icon: "error",
      });
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    list,
    current,
    loading,
    createWorkExperience,
    createWorkExperiences,
    getWorkExperiences,
    getWorkExperienceById,
    getWorkExperiencesByCandidateId,
    updateWorkExperience,
    deleteWorkExperience,
    saveWorkExperiences,
  };
};

export default useWorkExperience;
