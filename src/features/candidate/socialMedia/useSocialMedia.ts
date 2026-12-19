import { useDispatch } from "react-redux";
import useCandidate from "@/src/features/candidate/useCandidate";
import {
  reqCreateSocialMediaMultiple,
  reqCreateSocialMediaOne,
  reqDeleteSocialMedia,
  reqGetSocialMedia,
  reqGetSocialMediaById,
  reqUpdateSocialMedia,
} from "./request";
import { useAppSelector } from "@/src/redux/hooks";
import { setList, setLoading } from "./slice";
import { toPayload, type SocialMediaItem } from "./mappers";
import Swal from "sweetalert2";
import type { SocialMediaPayload } from "./type";

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong";

const useSocialMedia = () => {
  const dispatch = useDispatch();
  const { getCandidateById } = useCandidate();
  const { list, loading } = useAppSelector((state) => state.socialMedia);

  const getSocialMedia = () => {
    dispatch(setLoading(true));
    return reqGetSocialMedia()
      .then((res) => {
        dispatch(setList(res.data));
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to get social media",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const getSocialMediaById = (id: number) => {
    dispatch(setLoading(true));
    return reqGetSocialMediaById(id)
      .then((res) => res.data)
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to get socialMedia by id",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createSocialMedia = (payload: SocialMediaPayload) => {
    dispatch(setLoading(true));
    return reqCreateSocialMediaOne(payload)
      .then(async (res) => {
        await getCandidateById(payload.candidateId);
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to create social media",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const createSocialMultiple = (payloads: SocialMediaPayload[]) => {
    dispatch(setLoading(true));
    return reqCreateSocialMediaMultiple(payloads)
      .then((res) => res.data)
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to create social media",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const updateSocialeMedia = (id: number, payload: SocialMediaPayload) => {
    dispatch(setLoading(true));
    return reqUpdateSocialMedia(id, payload)
      .then(async (res) => {
        await getCandidateById(payload.candidateId);
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to update social media",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const deleteSocialeMedia = (id: number, candidateId?: number) => {
    dispatch(setLoading(true));
    return reqDeleteSocialMedia(id)
      .then(async (res) => {
        if (candidateId) {
          await getCandidateById(candidateId);
        }
        return res.data;
      })
      .catch((error: unknown) => {
        Swal.fire({
          title: "Failed to delete social media",
          text: errorMessage(error),
          icon: "error",
        });
        throw error;
      })
      .finally(() => {
        dispatch(setLoading(false));
      });
  };

  const saveSocialMedias = async (
    candidateId: number,
    items: SocialMediaItem[]
  ) => {
    if (items.length === 0) return [];
    dispatch(setLoading(true));
    try {
      return await Promise.all(
        items.map((item) => {
          const payload = toPayload(item, candidateId);
          return item.socialMediaId != null
            ? reqUpdateSocialMedia(item.socialMediaId, payload).then(
                (res) => res.data
              )
            : reqCreateSocialMediaOne(payload).then((res) => res.data);
        })
      );
    } catch (error: unknown) {
      Swal.fire({
        title: "Failed to save social media",
        text: errorMessage(error),
        icon: "error",
      });
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  return {
    getSocialMedia,
    getSocialMediaById,
    createSocialMedia,
    createSocialMultiple,
    updateSocialeMedia,
    deleteSocialeMedia,
    saveSocialMedias,
    list,
    loading,
  };
};

export default useSocialMedia;
