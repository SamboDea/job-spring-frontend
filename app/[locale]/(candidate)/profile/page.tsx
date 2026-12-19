"use client";

import ProfileAvatarUpload from "@/src/features/candidate/components/ProfileAvatarUpload";
import { authClient } from "@/src/lib/auth-client";
import EducationSection from "@/src/features/candidate/components/EducationSection";
import SkillSection from "@/src/features/candidate/components/SkillSection";
import AchievementSection from "@/src/features/candidate/components/AchievementSection";
import useCandidate from "@/src/features/candidate/useCandidate";
import LanguageSection from "@/src/features/candidate/components/LanguageSection";
import ReferenceSection from "@/src/features/candidate/components/ReferenceSection";
import { SaveChangesProvider } from "@/src/features/candidate/components/SaveChangesContext";
import FloatingSaveButton from "@/src/features/candidate/components/FloatingSaveButton";
import { Form, Formik, useFormikContext } from "formik";
import WorkExperienceSection from "@/src/features/candidate/components/WorkExperienceSection";
import PersonalInformationSection from "@/src/features/candidate/components/PersonalInformationSection";
import SocialMediaSection from "@/src/features/candidate/components/SocialMediaSection";
import { useEffect } from "react";
import useWorkExperience from "@/src/features/candidate/work-experience/useWorkExperience";
import { createEmpty as createEmptyWorkExp } from "@/src/features/candidate/work-experience/mappers";
import useEducation from "@/src/features/candidate/education/useEducation";
import {
  createEmpty as createEmptyEducation,
  EDUCATION_LEVELS,
} from "@/src/features/candidate/education/mappers";
import useReference from "@/src/features/candidate/reference/useReference";
import { createEmpty as createEmptyReference } from "@/src/features/candidate/reference/mappers";
import useAchievement from "@/src/features/candidate/achievement/useAchievement";
import { createEmpty as createEmptyAchievement } from "@/src/features/candidate/achievement/mappers";
import useLanguage from "@/src/features/candidate/languages/useLanguage";
import {
  createEmpty as createEmptyLanguage,
  LANGUAGE_LEVELS,
} from "@/src/features/candidate/languages/mappers";
import useSkill from "@/src/features/candidate/skills/useSkill";
import { createEmpty as createEmptySkill } from "@/src/features/candidate/skills/mappers";
import useSocialMedia from "@/src/features/candidate/socialMedia/useSocialMedia";
import { createEmpty as createEmptySocialMedia } from "@/src/features/candidate/socialMedia/mappers";
import { matchOption } from "@/src/features/candidate/cvImport/normalize";
import { clearDraft } from "@/src/features/candidate/cvImport/slice";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { validationSchema } from "@/src/features/candidate/validation";
import { ProfileFormValues } from "@/src/features/candidate/type";

function CvDraftSync() {
  const dispatch = useAppDispatch();
  const draft = useAppSelector((state) => state.cvImport.draft);
  const { values, setValues } = useFormikContext<ProfileFormValues>();

  useEffect(() => {
    if (!draft) return;

    const p = draft.personalInformation;
    setValues({
      ...values,
      name: p?.name || values.name,
      email: p?.email || values.email,
      contactNumber: p?.contactNumber || values.contactNumber,
      gender: p?.gender ?? values.gender,
      dateOfBirth: p?.dateOfBirth ?? values.dateOfBirth,
      address: p?.location || values.address,
      workExperiences:
        draft.workExperiences.length > 0
          ? draft.workExperiences.map((w) => ({
              ...createEmptyWorkExp(),
              jobTitle: w.jobTitle,
              companyName: w.companyName,
              country: w.country,
              city: w.city,
              startDate: w.startDate || null,
              endDate: w.endDate,
              isCurrent: w.isCurrent,
              jobResponsibility: w.jobResponsibility ?? "",
            }))
          : values.workExperiences,
      educations:
        draft.educations.length > 0
          ? draft.educations.map((e) => ({
              ...createEmptyEducation(),
              institution: e.institution,
              educationLevel:
                matchOption(
                  EDUCATION_LEVELS.map((l) => l.name),
                  e.educationLevel,
                ) ?? null,
              majorName: e.majorName || null,
              country: e.country || null,
              city: e.city || null,
              startDate: e.startDate || null,
              endDate: e.endDate,
              isCurrent: e.isCurrent,
            }))
          : values.educations,
      references:
        draft.references.length > 0
          ? draft.references.map((r) => ({
              ...createEmptyReference(),
              fullName: r.fullName,
              position: r.position,
              companyName: r.companyName,
              email: r.email,
              phoneNumber: r.phoneNumber,
            }))
          : values.references,
      achievements:
        draft.achievements.length > 0
          ? draft.achievements.map((a) => ({
              ...createEmptyAchievement(),
              title: a.title,
              achievementDate: a.achievementDate || null,
              description: a.description,
            }))
          : values.achievements,
      languages:
        draft.languages.length > 0
          ? draft.languages.map((l) => ({
              ...createEmptyLanguage(),
              languageName: l.languageName || null,
              languageLevel:
                matchOption(
                  LANGUAGE_LEVELS.map((lv) => lv.languageLevelName),
                  l.proficiencyLevel,
                ) ?? null,
            }))
          : values.languages,
      skills:
        draft.skills.length > 0
          ? draft.skills.map((s) => createEmptySkill(s.skillName))
          : values.skills,
      socialMedias:
        draft.socialMedia.length > 0
          ? draft.socialMedia.map((s) => ({
              ...createEmptySocialMedia(),
              platform: s.platform || null,
              socialMediaName: s.platform || "",
              socialMediaLink: s.url,
            }))
          : values.socialMedias,
    });

    dispatch(clearDraft());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  return null;
}

export default function ProfilePage() {
  const { data: session } = authClient.useSession();
  const userId =
    typeof session?.user?.id === "string" ? session.user.id : undefined;

  const { current, getCandidateByUserId, getCandidateById, updateCandidate } =
    useCandidate();
  const candidateId = current?.candidateId;
  const { saveWorkExperiences } = useWorkExperience();
  const { saveEducations } = useEducation();
  const { saveReferences } = useReference();
  const { saveAchievements } = useAchievement();
  const { saveLanguages } = useLanguage();
  const { saveSkills } = useSkill();
  const { saveSocialMedias } = useSocialMedia();

  useEffect(() => {
    if (!userId) return;
    getCandidateByUserId(userId)
      .then((candidate) => {
        if (candidate?.candidateId) {
          return getCandidateById(candidate.candidateId);
        }
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const initialValues: ProfileFormValues = {
    name: typeof session?.user?.name === "string" ? session.user.name : "",
    email: typeof session?.user?.email === "string" ? session.user.email : "",
    gender: current?.gender ?? null,
    contactNumber: current?.contactNumber ?? "",
    dateOfBirth: current?.dateOfBirth?.slice(0, 10) ?? null,
    country: current?.country ?? null,
    city: current?.city ?? null,
    industry: current?.industry ?? null,
    address: current?.address ?? "",
    description: current?.description ?? "",
    workExperiences: [],
    educations: [],
    references: [],
    achievements: [],
    languages: [],
    skills: [],
    socialMedias: [],
  };

  return (
    <SaveChangesProvider>
      <div className="min-h-screen bg-white">
        <div className="mx-auto space-y-8">
          <div className="bg-white overflow-hidden">
            <ProfileAvatarUpload />
          </div>
          <div className="flex flex-col gap-y-3 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">
            <Formik<ProfileFormValues>
              enableReinitialize
              validationSchema={validationSchema}
              initialValues={initialValues}
              onSubmit={async (values, { resetForm }) => {
                if (!candidateId) return;
                const personalChanged =
                  values.gender !== initialValues.gender ||
                  values.contactNumber !== initialValues.contactNumber ||
                  values.dateOfBirth !== initialValues.dateOfBirth ||
                  values.country !== initialValues.country ||
                  values.city !== initialValues.city ||
                  values.industry !== initialValues.industry ||
                  values.address !== initialValues.address ||
                  values.description !== initialValues.description;
                if (personalChanged) {
                  await updateCandidate(candidateId, {
                    gender: values.gender,
                    contactNumber: values.contactNumber || null,
                    dateOfBirth: values.dateOfBirth,
                    country: values.country,
                    city: values.city,
                    industry: values.industry,
                    address: values.address || null,
                    description: values.description || null,
                  });
                }
                await saveWorkExperiences(candidateId, values.workExperiences);
                await saveEducations(candidateId, values.educations);
                await saveReferences(candidateId, values.references);
                await saveAchievements(candidateId, values.achievements);
                await saveLanguages(candidateId, values.languages);
                await saveSkills(candidateId, values.skills);
                await saveSocialMedias(candidateId, values.socialMedias);
                await getCandidateById(candidateId);
                resetForm();
              }}
            >
              <Form className="contents">
                <CvDraftSync />
                <PersonalInformationSection />
                <div className="contents lg:block lg:col-span-6 lg:space-y-6 mt-3">
                  <WorkExperienceSection candidateId={candidateId} />
                  <ReferenceSection candidateId={candidateId} />
                  <SkillSection candidateId={candidateId} />
                  <SocialMediaSection candidateId={candidateId} />
                </div>
                <div className="contents lg:block lg:col-span-6 lg:space-y-6 mt-3">
                  <EducationSection candidateId={candidateId} />
                  <LanguageSection candidateId={candidateId} />
                  <AchievementSection candidateId={candidateId} />
                </div>
                <FloatingSaveButton />
              </Form>
            </Formik>
          </div>
        </div>
      </div>
    </SaveChangesProvider>
  );
}
