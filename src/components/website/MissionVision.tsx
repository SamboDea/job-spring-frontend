import Image from "next/image";
import { useTranslations } from "next-intl";
import { Target, Eye } from "lucide-react";
import ImageMissionAndVission from "@/public/illustration/OurMissionandVission.png";

const items = [
  {
    key: "mission",
    Icon: Target,
    tint: "bg-[#07c4ec]/10 text-[#0594b3]",
    order: "lg:order-1",
    text: "text-[#0594b3]",
  },
  {
    key: "vision",
    Icon: Eye,
    tint: "bg-[#71dd37]/15 text-[#3f8f16]",
    order: "lg:order-3",
    text: "text-[#3f8f16]",
  },
] as const;

export default function MissionVision() {
  const t = useTranslations("missionVision");

  return (
    <section className="mt-7">
      <h3 className="mx-auto grid w-full max-w-7xl px-4 mb-3 sm:px-6 text-[20px] font-bold tracking-tight text-slate-900 sm:text-3xl">
        {t(`mainTitle`)}
      </h3>
      <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_1.6fr_1fr]">
        {items.map(({ key, Icon, text, tint, order }) => (
          <article
            key={key}
            className={`relative h-full overflow-hidden bg-white ${order}`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`grid size-12 shrink-0 place-items-center rounded-xl ${tint}`}
              >
                <Icon className="size-6" aria-hidden />
              </div>
              <h2 className={`text-xl font-bold ${text}`}>
                {t(`${key}.title`)}
              </h2>
            </div>

            <p className="mt-4 font-medium leading-relaxed text-slate-700">
              {t(`${key}.text`)}
            </p>

            <ol className="mt-3">
              {(t.raw(`${key}.points`) as string[]).map((point, i) => (
                <li key={point} className="flex items-start gap-3 py-1">
                  <span className={`${text} font-bold`}>-</span>
                  <span className="text-sm leading-6 text-slate-600">
                    {point}
                  </span>
                </li>
              ))}
            </ol>
          </article>
        ))}

        {/* center illustration */}
        <Image
          src={ImageMissionAndVission}
          alt={`${t("mission.title")} & ${t("vision.title")}`}
          sizes="(max-width: 1024px) 100vw, 640px"
          className="mx-auto h-auto w-full animate-float motion-reduce:animate-none lg:order-2"
        />
      </div>
    </section>
  );
}
