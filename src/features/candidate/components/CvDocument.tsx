import type { CvData } from "../generate-cv/types";
import CvModern from "./cv-templates/CvModern";
import CvClassic from "./cv-templates/CvClassic";
import CvSidebar from "./cv-templates/CvSidebar";
import CvMinimal from "./cv-templates/CvMinimal";
import CvBanner from "./cv-templates/CvBanner";

export const CV_TEMPLATES = {
    modern: { label: "Modern", component: CvModern },
    classic: { label: "Classic", component: CvClassic },
    sidebar: { label: "Sidebar", component: CvSidebar },
    minimal: { label: "Minimal", component: CvMinimal },
    banner: { label: "Banner", component: CvBanner },
} as const;

export type CvTemplateId = keyof typeof CV_TEMPLATES;

export const CV_TEMPLATE_OPTIONS = (
    Object.entries(CV_TEMPLATES) as [CvTemplateId, (typeof CV_TEMPLATES)[CvTemplateId]][]
).map(([id, t]) => ({ id, label: t.label }));

export default function CvDocument({
    data,
    template = "modern",
}: {
    data: CvData;
    template?: CvTemplateId;
}) {
    const Template = (CV_TEMPLATES[template] ?? CV_TEMPLATES.modern).component;
    return <Template data={data} />;
}