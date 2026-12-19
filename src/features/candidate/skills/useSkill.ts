import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import useCandidate from "@/src/features/candidate/useCandidate";
import {
  setList,
  addSkill,
  updateInList,
  setLoading,
  setError,
  setCandidateSkills,
} from "./slice";
import {
  reqCreateSkill,
  reqDeleteCandidateSkill,
  reqDeleteSkill,
  reqGetCandidateSkills,
  reqGetSkillById,
  reqGetSkills,
  reqUpdateCandidateSkill,
} from "./request";
import { toPayload, type SkillItem } from "./mappers";
import type { SkillPayload } from "./types";
import Swal from "sweetalert2";

const errorMessage = (err: unknown, fallback: string) => {
  if (axios.isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message || err.message || fallback;
  }
  return err instanceof Error ? err.message : fallback;
};

const useSkill = () => {
  const dispatch = useAppDispatch();
  const { getCandidateById } = useCandidate();
  const { list, loading, error, candidateSkills } = useAppSelector(
    (state) => state.skill
  );

  const getSkills = () => {
    dispatch(setLoading(true));
    return reqGetSkills()
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to fetch skills");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createSkill = (skill: SkillPayload) => {
    dispatch(setLoading(true));
    return reqCreateSkill(skill)
      .then(async (res) => {
        dispatch(addSkill(res.data));
        if (skill.createdBy) {
          await getCandidateById(skill.createdBy);
        }
        return res.data;
      })
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to create skill");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getSkillById = (skillId: number) => {
    dispatch(setLoading(true));
    return reqGetSkillById(skillId.toString())
      .then((res) => {
        dispatch(updateInList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to fetch skill");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getCandidateSkills = (candidateId: number) => {
    dispatch(setLoading(true));
    return reqGetCandidateSkills(candidateId.toString())
      .then((res) => {
        dispatch(setCandidateSkills(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to fetch candidate skills");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const updateSkill = (
    candidateId: number,
    skillId: number,
    skill: SkillPayload
  ) => {
    dispatch(setLoading(true));
    return reqUpdateCandidateSkill(
      candidateId.toString(),
      skillId.toString(),
      skill
    )
      .then(async (res) => {
        dispatch(updateInList(res.data));
        await getCandidateById(candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to update skill");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteSkill = (skillId: number) => {
    dispatch(setLoading(true));
    return reqDeleteSkill(skillId.toString())
      .then((res) => res.data)
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to delete skill");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteCandidateSkill = (candidateId: number, skillId: number) => {
    dispatch(setLoading(true));
    return reqDeleteCandidateSkill(candidateId.toString(), skillId.toString())
      .then(async (res) => {
        await getCandidateById(candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        const msg = errorMessage(err, "Failed to delete candidate skill");
        dispatch(setError(msg));
        Swal.fire({ title: "Error", text: msg, icon: "error" });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const saveSkills = async (candidateId: number, items: SkillItem[]) => {
    const valid = items.filter((item) => item.skillName.trim().length > 0);
    if (valid.length === 0) return [];
    dispatch(setLoading(true));
    try {
      return await Promise.all(
        valid.map((item) => {
          const payload = toPayload(item, candidateId);
          return item.skillId != null
            ? reqUpdateCandidateSkill(
                candidateId.toString(),
                item.skillId.toString(),
                payload
              ).then((res) => res.data)
            : reqCreateSkill(payload).then((res) => res.data);
        })
      );
    } catch (err: unknown) {
      const msg = errorMessage(err, "Failed to save skills");
      dispatch(setError(msg));
      Swal.fire({ title: "Error", text: msg, icon: "error" });
      throw err;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    list,
    candidateSkills,
    loading,
    error,
    getSkills,
    createSkill,
    getSkillById,
    updateSkill,
    deleteSkill,
    deleteCandidateSkill,
    getCandidateSkills,
    saveSkills,
  };
};

export default useSkill;
