"use client";

import { useRef, useState } from "react";
import Image, { type StaticImageData } from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { GraduationCap, X, CheckCircle2 } from "lucide-react";
import TeamConnections from "./TeamConnections";
import Member1 from "@/public/members/DeaSambo.jpg";
import Member2 from "@/public/members/BunPanin.jpg";
import Member3 from "@/public/members/KunDaro.jpg";
import Member4 from "@/public/members/ChhounMakara.jpg";

type Text = { en: string; km: string };
type Person = {
  name: Text;
  role: Text;
  photo?: StaticImageData; // e.g. "/team/member1.jpg" (file in public/team/)
  experience?: Text[];
};

const leadTeacher: Person = {
  name: { en: "Teacher Name", km: "ឈ្មោះគ្រូ" },
  role: { en: "Lead Teacher", km: "គ្រូដឹកនាំ" },
};

/* sample experience: replace with each member's real experience */
const members: Person[] = [
  {
    name: { en: "Dea Sambo", km: "ឌា សំបូរ" },
    role: { en: "Frontend Developer", km: "អ្នកអភិវឌ្ឍន៍ Frontend" },
    experience: [
      {
        en: "Built pages with Next.js and TypeScript",
        km: "បង្កើតទំព័រដោយប្រើ Next.js និង TypeScript",
      },
      {
        en: "Designed responsive layouts with Tailwind CSS",
        km: "រចនាទំព័រ responsive ដោយប្រើ Tailwind CSS",
      },
    ],
    photo: Member1,
  },
  {
    name: { en: "Bun Panin", km: "ប៊ុន ប៉ានីន" },
    role: { en: "Backend Developer", km: "អ្នកអភិវឌ្ឍន៍ Backend" },
    experience: [
      {
        en: "Built REST APIs with Spring Boot",
        km: "បង្កើត REST API ដោយប្រើ Spring Boot",
      },
      {
        en: "Designed PostgreSQL databases",
        km: "រចនាមូលដ្ឋានទិន្នន័យ PostgreSQL",
      },
    ],
    photo: Member2,
  },
  {
    name: { en: "Kun Daro", km: "គុន​ ដារូ" },
    role: { en: "UI/UX Designer", km: "អ្នករចនា UI/UX" },
    experience: [
      {
        en: "Created wireframes and prototypes",
        km: "បង្កើត wireframe និង prototype",
      },
    ],
    photo: Member3,
  },
  {
    name: { en: "Chhoun Makara", km: "ឈួន​ មករា" },
    role: { en: "QA Tester", km: "អ្នកតេស្តប្រព័ន្ធ" },
    experience: [
      {
        en: "Tested features and reported bugs",
        km: "តេស្តមុខងារ និងរាយការណ៍បញ្ហា",
      },
    ],
    photo: Member4,
  },
];

function Avatar({
  person,
  name,
  className,
}: {
  person: Person;
  name: string;
  className: string;
}) {
  return (
    <div
      className={`shrink-0 rounded-full bg-linear-to-br from-[#07c4ec] to-[#71dd37] p-[3px] ${className}`}
    >
      <div className="relative grid size-full place-items-center overflow-hidden rounded-full border-4 border-white bg-slate-50">
        {person.photo ? (
          <Image
            src={person.photo}
            alt={name}
            fill
            sizes="160px"
            className="object-cover"
          />
        ) : (
          <span aria-hidden className="text-3xl font-bold text-[#0594b3]">
            {name.charAt(0)}
          </span>
        )}
      </div>
    </div>
  );
}

export default function OurTeam() {
  const t = useTranslations("team");
  const locale = useLocale() === "km" ? "km" : "en";
  const [selected, setSelected] = useState<Person | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const leadName = leadTeacher.name[locale];

  const openMember = (person: Person) => {
    setSelected(person);
    dialogRef.current?.showModal();
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4">
      <header className="mb-12">
       
      </header>
      <TeamConnections>
        {/* lead teacher */}
        <article
          data-node
          className="relative mx-auto mb-20 flex max-w-2xl flex-col items-center gap-6 overflow-hidden rounded-3xl bg-slate-900 p-8 text-center shadow-xl sm:flex-row sm:text-left"
        >
          <div
            aria-hidden
            className="absolute -right-16 -top-16 size-56 rounded-full bg-[#07c4ec]/25 blur-3xl"
          />
          <div
            aria-hidden
            className="absolute -bottom-20 -left-16 size-56 rounded-full bg-[#71dd37]/20 blur-3xl"
          />

          <Avatar
            person={leadTeacher}
            name={leadName}
            className="relative size-36"
          />

          <div className="relative">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#71dd37] ring-1 ring-white/15">
              <GraduationCap className="size-4" aria-hidden />
              {leadTeacher.role[locale]}
            </span>
            <h3 className="mt-3 text-2xl font-bold text-white">{leadName}</h3>
          </div>
        </article>

        {/* members */}
        <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((m, i) => (
            <li key={m.name.en} data-node>
              <button
                type="button"
                onClick={() => openMember(m)}
                className="group relative flex h-full w-full cursor-pointer flex-col items-center overflow-hidden rounded-3xl bg-white px-5 py-7 shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-2 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-[#07c4ec] motion-reduce:transition-none"
              >
                {/* slash of light */}
                <span
                  aria-hidden
                  className="card-slash"
                  style={{ animationDelay: `${i}s` }}
                />

                <Avatar
                  person={m}
                  name={m.name[locale]}
                  className="size-28 transition-transform duration-300 group-hover:scale-105"
                />
                <span className="mt-4 text-lg font-semibold text-slate-900">
                  {m.name[locale]}
                </span>
                <span className="mt-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {m.role[locale]}
                </span>
                <span className="mt-4 text-sm font-medium text-[#0594b3]">
                  {locale === "km" ? "មើលបទពិសោធន៍" : "View experience"} →
                </span>
              </button>
            </li>
          ))}
        </ul>
      </TeamConnections>
      {/* experience popup */}
      <dialog
        ref={dialogRef}
        onClose={() => setSelected(null)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        aria-labelledby="member-name"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-0 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm open:animate-pop motion-reduce:animate-none"
      >
        {selected && (
          <div className="relative p-8">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label={locale === "km" ? "បិទ" : "Close"}
              className="absolute right-4 top-4 cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
            >
              <X className="size-5" />
            </button>

            <div className="flex flex-col items-center text-center">
              <Avatar
                person={selected}
                name={selected.name[locale]}
                className="size-28"
              />
              <h3
                id="member-name"
                className="mt-4 text-xl font-bold text-slate-900"
              >
                {selected.name[locale]}
              </h3>
              <p className="text-sm text-slate-500">{selected.role[locale]}</p>
            </div>

            <h4 className="mb-3 mt-6 font-semibold text-slate-900">
              {locale === "km" ? "បទពិសោធន៍" : "Experience"}
            </h4>
            <ul className="space-y-2">
              {selected.experience?.map((item, i) => (
                <li
                  key={item.en}
                  style={{ animationDelay: `${150 + i * 100}ms` }}
                  className="flex animate-rise gap-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 motion-reduce:animate-none"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-[#71dd37]"
                    aria-hidden
                  />
                  {item[locale]}
                </li>
              ))}
            </ul>
          </div>
        )}
      </dialog>
    </section>
  );
}
