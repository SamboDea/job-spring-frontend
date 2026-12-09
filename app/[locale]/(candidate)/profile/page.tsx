"use client";

import ProfileAvatarUpload from "@/src/features/candidate/components/ProfileAvatarUpload";
import { authClient } from "@/src/lib/auth-client";
import { PersonalInformationSection } from "@/src/features/candidate/components/PersonalInformationSection";
import WorkExperienceSection from "@/src/features/candidate/components/WorkExperienceSection";
import EducationSection from "@/src/features/candidate/components/EducationSection";
import SkillSection from "@/src/features/candidate/components/SkillSection";
import AchievementSection from "@/src/features/candidate/components/AchievementSection";
import useCandidate from "@/src/features/candidate/useCandidate";
import LanguageSection from "@/src/features/candidate/components/LanguageSection";
import ReferenceSection from "@/src/features/candidate/components/ReferenceSection";
import SocialMediaSection from "@/src/features/candidate/components/SocialMediaSection";

export default function ProfilePage() {
    const { data: session } = authClient.useSession();
    const { current } = useCandidate();
    const candidateId = current?.candidateId;

    const userId = typeof session?.user?.id === "string"
        ? session.user.id
        : undefined;

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-6xl mx-auto space-y-8">
                <div className="bg-white overflow-hidden">
                    <ProfileAvatarUpload />
                    <PersonalInformationSection userId={userId} />
                </div>
                <div className="flex flex-col gap-y-6 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-16">

                    <div className="contents lg:block lg:col-span-6 lg:space-y-6">
                        <section className="order-1"><WorkExperienceSection candidateId={candidateId} /></section>
                        <section className="order-3"><SkillSection /></section>
                        <section className="order-5"><LanguageSection /></section>
                        {/* <section className="order-7"><SocialMediaSection /></section> */}
                    </div>


                    <div className="contents lg:block lg:col-span-6 lg:space-y-6">
                        <section className="order-2"><EducationSection /></section>
                        <section className="order-4"><ReferenceSection /></section>
                        <section className="order-6"><AchievementSection /></section>
                    </div>
                </div>
            </div>
        </div >
    );
}