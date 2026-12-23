"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Briefcase, TrendingUp, Award } from "lucide-react";
import JobSpringPlatform from "@/public/illustration/Gemini_Generated_Image.jpeg";

type Point = { x: number; y: number };

const copy = {
  en: {
    title: "Our Team",
    intro: "Together, we build success with JobSpring.",
    final: "Together, we build the future of careers.",
    caption: "JobSpring platform: build success",
    steps: ["Opportunity", "Growth", "Success"],
  },
  km: {
    title: "ក្រុមរបស់យើង",
    intro: "រួមគ្នា យើងកសាងភាពជោគជ័យជាមួយ JobSpring។",
    final: "រួមគ្នា យើងកសាងអនាគតនៃអាជីព។",
    caption: "វេទិកា JobSpring៖ កសាងភាពជោគជ័យ",
    steps: ["ឱកាស", "ការរីកចម្រើន", "ជោគជ័យ"],
  },
};

/* milestones as fractions of the finale box */
const growth = [
  { x: 0.12, y: 0.85 },
  { x: 0.34, y: 0.62 },
  { x: 0.6, y: 0.38 },
];
const icons = [Briefcase, TrendingUp, Award];

/* smooth curves through points: arch over a row, S-curve otherwise */
function curves(points: Point[]) {
  return points
    .slice(1)
    .map((p, i) => {
      const a = points[i];
      if (Math.abs(p.y - a.y) < 10) {
        return `C ${a.x} ${a.y - 36}, ${p.x} ${p.y - 36}, ${p.x} ${p.y}`;
      }
      const mid = (a.y + p.y) / 2;
      return `C ${a.x} ${mid}, ${p.x} ${mid}, ${p.x} ${p.y}`;
    })
    .join(" ");
}

/* team row -> straight drop with a rounded fold -> milestones -> down to the image */
function buildTeamPath(team: Point[], steps: Point[], teamBottom: number) {
  const last = team[team.length - 1];
  const start = steps[0];
  const r = 28; // corner radius of the fold
  const foldY = Math.min(teamBottom + 44, start.y - r - 8);
  const dx = start.x - last.x;
  const dir = Math.sign(dx) || 1;

  const fold =
    Math.abs(dx) > r * 2
      ? `V ${foldY - r} Q ${last.x} ${foldY} ${last.x + dir * r} ${foldY} ` +
        `H ${start.x - dir * r} Q ${start.x} ${foldY} ${start.x} ${foldY + r} V ${start.y}`
      : `L ${start.x} ${start.y}`;

  return `M ${team[0].x} ${team[0].y} ${curves(team)} ${fold} ${curves(steps)}`;
}

export default function TeamConnections({ children }: { children: ReactNode }) {
  const t = copy[useLocale() === "en" ? "en" : "km"];
  const rootRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const [nodes, setNodes] = useState<Point[]>([]);
  const [path, setPath] = useState("");
  const [height, setHeight] = useState(0);
  const [arrow, setArrow] = useState<Point | null>(null);
  const [visible, setVisible] = useState(false);
  const [motionOk, setMotionOk] = useState(false);
  const [done, setDone] = useState(false); // line reached the end

  useEffect(() => {
    const root = rootRef.current;
    const finale = finaleRef.current;
    const image = imageRef.current;
    if (!root || !finale || !image) return;

    setMotionOk(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const measure = () => {
      const base = root.getBoundingClientRect();
      const cards = Array.from(root.querySelectorAll("[data-node]"));
      // one node just above each element marked with data-node
      const team = cards.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          x: r.left - base.left + r.width / 2,
          y: r.top - base.top - 14,
        };
      });
      const teamBottom =
        cards[cards.length - 1].getBoundingClientRect().bottom - base.top;

      const f = finale.getBoundingClientRect();
      const steps = growth.map((g) => ({
        x: f.left - base.left + g.x * f.width,
        y: f.top - base.top + g.y * f.height,
      }));

      // the line ends just above the image, pointing down into it
      const i = image.getBoundingClientRect();
      const end = {
        x: i.left - base.left + i.width / 2,
        y: i.top - base.top - 24,
      };

      setNodes([...team, ...steps]);
      setArrow(end);
      setPath(buildTeamPath(team, [...steps, end], teamBottom));
      setHeight(base.height);
    };

    const resize = new ResizeObserver(measure);
    resize.observe(root);

    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          seen.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    seen.observe(root);

    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  // reveal the image when the line finishes (matches the 4.5s CSS draw time)
  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => setDone(true), motionOk ? 4500 : 0);
    return () => clearTimeout(id);
  }, [visible, motionOk]);

  return (
    <div
      ref={rootRef}
      className={`team-links relative isolate ${visible ? "is-visible" : ""}`}
    >
      <h3 className="text-[20px] font-bold tracking-tight mb-3 text-slate-900 sm:text-3xl">
        {t.title}
      </h3>
      <p className="mb-14 text-slate-600">{t.intro}</p>

      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient
            id="team-gradient"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="0"
            y2={height}
          >
            <stop offset="0" stopColor="#71DD37" />
            <stop offset="0.5" stopColor="#07C4EC" />
            <stop offset="1" stopColor="#71DD37" />
          </linearGradient>
        </defs>

        <path className="link-line" d={path} pathLength={1} />

        {nodes.map((n, i) => (
          <circle
            key={i}
            className="link-node"
            cx={n.x}
            cy={n.y}
            r={5}
            style={{ transitionDelay: `${(i / nodes.length) * 4}s` }}
          />
        ))}

        {/* arrowhead pointing down into the image */}
        {arrow && (
          <polyline
            className="link-arrow"
            points={`${arrow.x - 13},${arrow.y - 8} ${arrow.x},${arrow.y + 7} ${arrow.x + 13},${arrow.y - 8}`}
          />
        )}

        {visible && motionOk && path && (
          <circle className="link-particle" r={4}>
            <animateMotion dur="9s" repeatCount="indefinite" path={path} />
          </circle>
        )}
      </svg>

      {children}

      {/* milestones the line passes through */}
      <div ref={finaleRef} className="relative mx-auto mt-16 h-56 max-w-2xl">
        {t.steps.map((label, i) => {
          const Icon = icons[i];
          return (
            <span
              key={label}
              className="absolute ml-3 mt-1 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200"
              style={{
                left: `${growth[i].x * 100}%`,
                top: `${growth[i].y * 100}%`,
              }}
            >
              <Icon className="size-3.5 text-[#07C4EC]" aria-hidden />
              {label}
            </span>
          );
        })}
      </div>

      {/* platform image: fades in when the line reaches it */}
      <figure
        ref={imageRef}
        className={`mt-16 transition duration-700 motion-reduce:transition-none ${
          done ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
      >
        <div className="relative aspect-video overflow-hidden rounded-3xl bg-slate-50 shadow-[0_24px_60px_-20px_rgb(7_196_236/0.5)] ring-1 ring-slate-200">
          <Image
            src={JobSpringPlatform}
            alt={t.caption}
            fill
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
        </div>
        <figcaption className="mt-4 text-center text-sm font-medium text-slate-500">
          {t.caption}
        </figcaption>
      </figure>

      <p className="mt-6 text-center text-xl font-bold text-slate-900 sm:text-2xl">
        {t.final}
      </p>
    </div>
  );
}
