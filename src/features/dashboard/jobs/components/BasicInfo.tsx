"use client";

import { AutocompleteFormField, DateField, TextFormField } from "@/src/components/common/AppFormField";
import khans from "@/src/data/phnom-penh-khans.json";
import provinces from "@/src/data/cambodia-provinces.json";
import { industry, employmentTypes, workMode } from "@/src/constants/job-data";
import dynamic from "next/dynamic";

const MapLocationPicker = dynamic(() => import("@/src/components/dashboard/MapLocationPicker"), {
    ssr: false,
    loading: () => <div className="h-80 animate-pulse rounded-lg bg-gray-100" />,
});

const KhanOptions = khans.map((khan) => khan.name);
const ProvinceOptions = provinces.map((province) => province.name);
const IndustryOptions = industry.map((item) => item.name);
const EmploymentTypeOptions = employmentTypes.map((type) => type.name);
const WorkModeOptions = workMode.map((mode) => mode.name);

export default function BasicInfo() {
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <TextFormField
                    name="jobTitle"
                    label="Job Title"
                    placeholder="e.g. Software Engineer"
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
                
                <DateField name="dateline" label="Deadline" />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <AutocompleteFormField
                    name="industry"
                    label="Industry"
                    options={IndustryOptions}
                    multiple={false}
                />
                <AutocompleteFormField
                    name="employmentType"
                    label="Employment Type"
                    options={EmploymentTypeOptions}
                    multiple={false}
                />
                
                <AutocompleteFormField
                    name="province"
                    label="Province"
                    options={ProvinceOptions}
                    multiple={false}
                />
                <AutocompleteFormField
                    name="khan"
                    label="Khan"
                    options={KhanOptions}
                    multiple={false}
                />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-3">
                    <AutocompleteFormField
                    name="workMode"
                    label="Work Mode"
                    options={WorkModeOptions}
                    multiple={false}
                />
                </div>
                <div className="lg:col-span-9">
                    <TextFormField
                        name="location"
                        label="Location"
                        placeholder="take a look at the map below to select the location"
                    />
                </div>
            </div>

            <MapLocationPicker />
        </div>
    )
}