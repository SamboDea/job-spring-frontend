"use client";

import { useState } from "react";
import { Form, Formik, FormikHelpers } from "formik";
import FormProgress from "@/src/components/dashboard/FormProgress";
import { jobSteps } from "@/src/constants/job-data";
import { stepSchemas } from "@/src/features/dashboard/jobs/validation";
import { CreateJobValues, initialValues } from "@/src/features/dashboard/jobs/types";
import Description from "@/src/features/dashboard/jobs/components/Description";
import BasicInfo from "@/src/features/dashboard/jobs/components/BasicInfo";
import Requirement from "@/src/features/dashboard/jobs/components/Requirement";
import Salary from "@/src/features/dashboard/jobs/components/Salary";
import Publishing from "@/src/features/dashboard/jobs/components/Publishing";

export default function CreateJobPage() {
    const [step, setStep] = useState(0);
    const isLast = step === jobSteps.length - 1;

    const goToStep = (next: number) => {
        setStep(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (
        values: CreateJobValues,
        { setSubmitting, setTouched, resetForm }: FormikHelpers<CreateJobValues>
    ) => {
        if (!isLast) {
            setTouched({});
            setSubmitting(false);
            goToStep(step + 1);
            return;
        }

        try {
            const payload = {
                ...values,
                salaryMin: values.salaryMin ? Number(values.salaryMin) : null,
                salaryMax: values.salaryMax ? Number(values.salaryMax) : null,
            };
            console.log(payload);
            resetForm();
            goToStep(0);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="overflow-hidden rounded-sm bg-white p-4 shadow-[0_2px_6px_0_rgba(67,89,113,0.12)]">
            <h2 className="mb-4 text-[1.125rem] font-medium text-[#566a7f]">Post New Job</h2>
            <FormProgress steps={jobSteps} current={step} onStepClick={goToStep} />
            <Formik
                initialValues={initialValues}
                validationSchema={stepSchemas[step]}
                onSubmit={handleSubmit}
            >
                {({ isSubmitting }) => (
                    <Form className="mt-6 space-y-5">
                        {step === 0 && (
                            <BasicInfo />
                        )}
                        {step === 1 && (
                            <Description />
                        )}
                        {step === 2 && (
                            <Requirement />
                        )}
                        {step === 3 && (
                            <Salary />
                        )}
                        {step === 4 && (
                            <Publishing onEdit={goToStep} />
                        )}

                        <div className="flex justify-between pt-4">
                            <button
                                type="button"
                                disabled={step === 0}
                                onClick={() => goToStep(step - 1)}
                                className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Back
                            </button>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="cursor-pointer rounded-lg bg-[#14533f] px-5 py-2 text-sm text-white hover:bg-[#0f4332] disabled:opacity-50"
                            >
                                {isLast ? "Publish Job" : "Next"}
                            </button>
                        </div>
                    </Form>
                )}
            </Formik>
        </div>
    );
}

function StepPlaceholder({ title }: { title: string }) {
    return (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
            {title}: fields coming soon
        </div>
    );
}