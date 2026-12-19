import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import useCandidate from "@/src/features/candidate/useCandidate";
import { setList, setLoading } from "./slice";
import {
  reqCreateCandidateAchievement,
  reqDeleteCandidateAchievement,
  reqGetAchievementByCandidateId,
  reqGetAchievementById,
  reqGetAchievements,
  reqUpdateCandidateAchievement,
} from "./request";
import { toPayload, type AchievementItem } from "./mappers";
import type { AchievementPayload } from "./types";
import Swal from "sweetalert2";

const errorMessage = (err: unknown, fallback: string) =>
  err instanceof Error ? err.message : fallback;

const useAchievement = () => {
  const dispatch = useAppDispatch();
  const { current: candidate, getCandidateById } = useCandidate();
  const { list, loading } = useAppSelector((state) => state.achievement);

  const getAchievement = () => {
    dispatch(setLoading(true));
    return reqGetAchievements()
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        Swal.fire({
          title: "Error",
          text: errorMessage(err, "Failed to fetch achievements"),
          icon: "error",
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getAchievementById = (id: number) => {
    dispatch(setLoading(true));
    return reqGetAchievementById(id.toString())
      .then((res) => {
        dispatch(setList([res.data]));
        return res.data;
      })
      .catch((err: unknown) => {
        Swal.fire({
          title: "Error",
          text: errorMessage(err, "Failed to fetch achievement"),
          icon: "error",
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getAchievementByCandidateId = (candidateId: number) => {
    dispatch(setLoading(true));
    return reqGetAchievementByCandidateId(candidateId.toString())
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((err: unknown) => {
        Swal.fire({
          title: "Error",
          text: errorMessage(err, "Failed to fetch achievement"),
          icon: "error",
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createAchievement = (payload: AchievementPayload) => {
    dispatch(setLoading(true));
    return reqCreateCandidateAchievement(payload)
      .then(async (res) => {
        dispatch(setList([...list, res.data]));
        await getCandidateById(payload.candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        Swal.fire({
          title: "Error",
          text: errorMessage(err, "Failed to create achievement"),
          icon: "error",
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const updateAchievement = (
    achievementId: number,
    payload: AchievementPayload
  ) => {
    dispatch(setLoading(true));
    return reqUpdateCandidateAchievement(achievementId.toString(), payload)
      .then(async (res) => {
        dispatch(
          setList(
            list.map((a) => (a.achievementId === achievementId ? res.data : a))
          )
        );
        await getCandidateById(payload.candidateId);
        return res.data;
      })
      .catch((err: unknown) => {
        Swal.fire({
          title: "Error",
          text: errorMessage(err, "Failed to update achievement"),
          icon: "error",
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteAchievement = (id: number, candidateId?: number) => {
    dispatch(setLoading(true));
    return reqDeleteCandidateAchievement(id.toString())
      .then(async (res) => {
        dispatch(setList(list.filter((a) => a.achievementId !== id)));
        if (candidateId) {
          await getCandidateById(candidateId);
        }
        return res.data;
      })
      .catch((err: unknown) => {
        Swal.fire({
          title: "Error",
          text: errorMessage(err, "Failed to delete achievement"),
          icon: "error",
        });
        throw err;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const saveAchievements = async (
    candidateId: number,
    items: AchievementItem[]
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
          return item.achievementId != null
            ? reqUpdateCandidateAchievement(
                item.achievementId.toString(),
                payload
              ).then((res) => res.data)
            : reqCreateCandidateAchievement(payload).then((res) => res.data);
        })
      );
    } catch (err: unknown) {
      Swal.fire({
        title: "Error",
        text: errorMessage(err, "Failed to save achievements"),
        icon: "error",
      });
      throw err;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    list,
    loading,
    getAchievement,
    getAchievementById,
    getAchievementByCandidateId,
    createAchievement,
    updateAchievement,
    deleteAchievement,
    saveAchievements,
  };
};

export default useAchievement;
