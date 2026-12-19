import Swal from "sweetalert2";
import axios from "axios";
import useCandidate from "@/src/features/candidate/useCandidate";
import {
  reqGetEducationsByCandidateId,
  reqCreateEducation,
  reqUpdateEducation,
  reqDeleteEducation,
} from "./request";
import {
  setLoading,
  setEducationList,
  addEducation,
  updateEducationInList,
  removeEducationFromList,
} from "./slice";
import { toPayload, type EducationItem } from "./mappers";
import type { EducationPayload } from "@/src/features/candidate/education/types";
import { useAppSelector, useAppDispatch } from "@/src/redux/hooks";

const errorMessage = (err: unknown, fallback: string) => {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
};

export default function useEducation() {
  const dispatch = useAppDispatch();
  const { getCandidateById } = useCandidate();
  const { list, loading } = useAppSelector((state) => state.education);

  const getEducationsByCandidateId = (candidateId: number) => {
    dispatch(setLoading(true));

    return reqGetEducationsByCandidateId({ candidateId })
      .then((res) => {
        dispatch(setEducationList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        if (axios.isAxiosError(err) && err.response?.status === 404) {
          dispatch(setEducationList([]));
          return [];
        }
        console.error("Failed to fetch educations by candidateId", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err, "Failed to fetch education records"),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createEducation = (data: EducationPayload) => {
    dispatch(setLoading(true));

    return reqCreateEducation(data)
      .then(async (res) => {
        dispatch(addEducation(res.data));
        await getCandidateById(data.candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to create education", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err, "Failed to create education"),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const updateEducation = (id: number, data: EducationPayload) => {
    dispatch(setLoading(true));

    return reqUpdateEducation({ id, data })
      .then(async (res) => {
        dispatch(updateEducationInList(res.data));
        await getCandidateById(data.candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        console.error("Failed to update education", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err, "Failed to update education"),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteEducation = (id: number, candidateId?: number) => {
    dispatch(setLoading(true));

    return reqDeleteEducation({ id })
      .then(async () => {
        dispatch(removeEducationFromList(id));
        if (candidateId) {
          await getCandidateById(candidateId);
        }
      })
      .catch((err: unknown) => {
        console.error("Failed to delete education", err);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: errorMessage(err, "Failed to delete education record"),
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const saveEducations = async (
    candidateId: number,
    items: EducationItem[]
  ) => {
    if (items.length === 0) return [];
    dispatch(setLoading(true));
    try {
      return await Promise.all(
        items.map((item) => {
          const payload = toPayload(item, candidateId);
          return item.educationId != null
            ? reqUpdateEducation({ id: item.educationId, data: payload }).then(
                (res) => res.data
              )
            : reqCreateEducation(payload).then((res) => res.data);
        })
      );
    } catch (err: unknown) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: errorMessage(err, "Failed to save educations"),
      });
      throw err;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    list,
    loading,
    getEducationsByCandidateId,
    createEducation,
    updateEducation,
    deleteEducation,
    saveEducations,
  };
}
