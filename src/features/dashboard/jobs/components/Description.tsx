import { RichTextField } from "@/src/components/common/AppFormField";

export default function Description() {
    return (
        <div className="space-y-8">
            <RichTextField
                name="description"
                label="Job Description"
                placeholder="Describe the job in more detail"
                minHeight={325}
            />
            <RichTextField
                name="requirements"
                label="Job Requirements"
                placeholder="List the requirements for the job"
                minHeight={325}
            />
        </div>
    )
}