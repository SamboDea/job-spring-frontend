import { RichTextField } from "@/src/components/common/AppFormField";

export default function Description() {
    return (
        <>
            <RichTextField
                name="description"
                label="Job Description"
                placeholder="Describe the job in more detail"
                minHeight={325}
            />
        </>
    )
}