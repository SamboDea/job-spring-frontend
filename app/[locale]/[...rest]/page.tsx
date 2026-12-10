// app/[locale]/[...rest]/page.tsx
// With next-intl, URLs that match no route (e.g. /en/anything) do not reach
// app/[locale]/not-found.tsx by themselves. This catch-all forces it.
import { notFound } from "next/navigation";

export default function CatchAllPage() {
    notFound();
}