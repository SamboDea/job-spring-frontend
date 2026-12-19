"use client";

import { useEffect } from "react";
import { useFormikContext } from "formik";
import { AutocompleteFormField, CurrencyFormField, SwitchFormField } from "@/src/components/common/AppFormField";
import { salaryTypes, currencies, benefitOptions } from "@/src/constants/job-data";
import type { CreateJobValues } from "@/src/features/dashboard/jobs/types";
import { formatMoney, type Currency } from "@/src/lib/utils";

const SalaryTypeOptions = salaryTypes.map((t) => t.name);
const CurrencyOptions = currencies.map((c) => c.name);
const BenefitOptions = benefitOptions.map((b) => b.name);

const PERIOD: Record<string, string> = { Monthly: "month", Daily: "day", Hourly: "hour" };

export default function Salary() {
    const { values, setFieldValue } = useFormikContext<CreateJobValues>();
    const negotiable = values.salaryType === "Negotiable";
    const currency: Currency = values.currency === "KHR" ? "KHR" : "USD";
    const period = PERIOD[values.salaryType];
    const min = formatMoney(values.salaryMin, currency);
    const max = formatMoney(values.salaryMax, currency);

    // Clear the amounts when the salary becomes negotiable
    useEffect(() => {
        if (negotiable) {
            setFieldValue("salaryMin", "");
            setFieldValue("salaryMax", "");
        }
    }, [negotiable, setFieldValue]);

    // KHR has no decimals, so round existing amounts when switching from USD
    useEffect(() => {
        if (currency !== "KHR") return;
        (["salaryMin", "salaryMax"] as const).forEach((key) => {
            const v = values[key];
            if (typeof v === "number" && !Number.isInteger(v)) {
                setFieldValue(key, Math.round(v));
            }
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currency]);

    const preview = negotiable
    ? "Negotiable"
    : min && max
        ? `${min} - ${max} / ${period}`
        : min
            ? `${min} / ${period}`
            : null;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AutocompleteFormField
                    name="salaryType"
                    label="Salary Type"
                    options={SalaryTypeOptions}
                    multiple={false}
                />
                <CurrencyFormField
                    name="salaryMin"
                    label="Minimum Salary"
                    currency={currency}
                    placeholder={currency === "KHR" ? "e.g. 2,000,000" : "e.g. 500"}
                    disabled={negotiable}
                />
                <CurrencyFormField
                    name="salaryMax"
                    label="Maximum Salary"
                    currency={currency}
                    placeholder={currency === "KHR" ? "e.g. 3,000,000" : "e.g. 800"}
                    disabled={negotiable}
                />
                <AutocompleteFormField
                    name="currency"
                    label="Currency"
                    options={CurrencyOptions}
                    multiple={false}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-9">
                    <AutocompleteFormField
                        name="additionalBenefits"
                        label="Additional Benefits"
                        options={BenefitOptions}
                        multiple
                    />
                </div>
                <div className="flex items-center lg:col-span-3">
                    <SwitchFormField name="salaryVisible" label="Show salary publicly" />
                </div>
            </div>

            {preview && (
                <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600">
                    Candidates will see:{" "}
                    <span className="font-medium text-gray-900">
                        {values.salaryVisible ? preview : "Salary hidden"}
                    </span>
                </p>
            )}
        </div>
    );
}