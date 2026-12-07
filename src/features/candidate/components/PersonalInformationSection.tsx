"use client";

import {
    AutocompleteFormField,
    DateField,
    RichTextField,
    TextFormField,
} from "@/src/components/common/AppFormField";

import { useTranslations } from "next-intl";
import { Formik, Form, useFormikContext } from "formik";
import { useEffect, useMemo, useState } from "react";
import useCandidate from "@/src/features/candidate/useCandidate";
import { personalInfoValidationSchema } from "@/src/features/candidate/personal-information/validation";
import { SubmitButton } from "./SubmitButton";
import { authClient } from "@/src/lib/auth-client";
import LoadingOverlay from "@/src/components/common/LoadingOverlay";
import Swal from "sweetalert2";
import { Divider } from "@mui/material";
import provinces from "@/src/data/cambodia-provinces.json";
import khans from "@/src/data/phnom-penh-khans.json";
import countries from "@/src/data/countries.json";
import { useAppDispatch, useAppSelector } from "@/src/redux/hooks";
import { clearPersonal } from "@/src/features/candidate/cvImport/slice";
import { matchOption } from "@/src/features/candidate/cvImport/normalize";

const provinceOptions = provinces.map((p) => p.name);
const khanOptions = khans.map((k) => k.name);
const country = countries.map((c) => c.name);

interface PersonalInformationSectionProps {
    userId: string | undefined;
}

// Fills EMPTY fields from the imported CV. Never overwrites saved data, never touches email.
// The user still has to click Save.
function CvPrefill() {
    const { values, setValues } = useFormikContext<Record<string, any>>();
    const dispatch = useAppDispatch();
    const p = useAppSelector((s) => s.cvImport.draft?.personalInformation);

    useEffect(() => {
        if (!p) return;

        const gender = ["Male", "Female"].find(
            (g) => g.toLowerCase() === (p.gender ?? "").toLowerCase()
        );
        const city = matchOption(provinceOptions, p.location);

        setValues({
            ...values,
            name: values.name || p.name,
            contactNumber: values.contactNumber || p.contactNumber,
            gender: values.gender || gender || "",
            dateOfBirth: values.dateOfBirth || p.dateOfBirth || "",
            city: values.city || city || "",
        });

        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "info",
            title: "Details filled from your CV. Review and click Save.",
            showConfirmButton: false,
            timer: 3500,
        });

        dispatch(clearPersonal());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [p]);

    return null;
}

export function PersonalInformationSection({
    userId,
}: PersonalInformationSectionProps) {
    const t = useTranslations("PersonalInfo");
    const { data: session, isPending } = authClient.useSession();
    const provinceOptions = provinces.map((p) => p.name);
    const khanOptions = khans.map((k) => k.name);
    const countryOptions = countries.map((c) => c.name);
    const [mounted, setMounted] = useState(false);
    useEffect(() => {
        setMounted(true);
    }, []);

    const {
        current,
        getCandidateByUserId,
        createCandidate,
        updateCandidate,
    } = useCandidate();

    useEffect(() => {
        if (userId) {
            getCandidateByUserId(userId).catch(() => { });
        }
    }, [userId]);

    const sessionReady = mounted && !isPending;

    const initialValues = useMemo(
        () => ({
            name: sessionReady ? session?.user?.name ?? "" : "",
            gender: current?.gender ?? "",
            contactNumber: current?.contactNumber ?? "",
            email: sessionReady ? session?.user?.email ?? "" : "",
            dateOfBirth: current?.dateOfBirth ?? "",
            country: current?.country ?? "",
            jobTitle: current?.jobTitle ?? "",
            city: current?.city ?? "",
            address: current?.address ?? "",
            industry: current?.industry ?? "",
            githubUsername: current?.githubUsername ?? "",
            linkedinUsername: current?.linkedinUsername ?? "",
            portfolio: current?.portfolio ?? "",
            description: current?.description ?? "",
        }),
        [current, sessionReady, session?.user?.name, session?.user?.email]
    );

    return (
        <>
            <LoadingOverlay show={isPending} />
            <Formik
                initialValues={initialValues}
                enableReinitialize
                validationSchema={personalInfoValidationSchema}
                onSubmit={async (values, { setSubmitting }) => {
                    try {
                        if (current?.candidateId) {
                            await updateCandidate(current.candidateId, values);
                        } else {
                            await createCandidate({ ...values, userId });
                        }
                        Swal.fire({
                            title: "Success",
                            text: current?.candidateId
                                ? "Personal information updated successfully"
                                : "Personal information created successfully",
                            icon: "success",
                            timer: 2500,
                        });
                    } catch (err) {
                        console.error("Failed to save personal information", err);
                        Swal.fire({
                            title: "Error",
                            text: "Failed to save personal information",
                            icon: "error",
                        });
                    } finally {
                        setSubmitting(false);
                    }
                }}
            >
                <Form>
                    <CvPrefill />
                    <div className="space-y-6 mt-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <TextFormField
                                name="name"
                                label={t("fullName")}
                                placeholder="e.g. John Doe"
                            />

                            <AutocompleteFormField
                                name="gender"
                                label="Gender"
                                options={["Male", "Female"]}
                                multiple={false}
                            />

                            <TextFormField
                                name="contactNumber"
                                label="Phone"
                                placeholder="e.g. 1234567890"
                            />

                            <TextFormField
                                name="email"
                                type="email"
                                label="Email"
                                placeholder="e.g. example@example.com"
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <DateField name="dateOfBirth" label="Date of birth" />

                            <AutocompleteFormField
                                name="country"
                                label="Country"
                                options={countryOptions}
                                multiple={false}
                            />
                            <AutocompleteFormField
                                name="city"
                                label="City"
                                options={provinceOptions}
                                multiple={false}
                            />

                            <AutocompleteFormField
                                name="industry"
                                label="Industry"
                                options={[
                                    "Information Technology",
                                    "Finance",
                                    "Banking",
                                    "Health",
                                ]}
                                multiple={false}
                            />

                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            <TextFormField
                                name="address"
                                label="Address"
                                placeholder="e.g. 123 Main St"
                            />
                        </div>

                        <div className="flex flex-col lg:flex-row items-end gap-4 rounded-none">
                            <div className="flex-1 w-full ">
                                <RichTextField
                                    name="description"
                                    label="Description"
                                    placeholder="Describe yourself"
                                />
                            </div>
                        </div>
                        <div className="w-full lg:w-auto">
                            <SubmitButton />
                        </div>
                        <Divider />
                    </div>
                </Form>
            </Formik>
        </>
    );
}

export default PersonalInformationSection;