import { RichTextField } from "@/src/components/common/AppFormField";

export default function Requirement() {
    return (
        <>
            <RichTextField
                name="requirement"
                label="Job Requirement"
                placeholder="Describe the job in more detail"
                minHeight={325}
            />
        </>
    )
}