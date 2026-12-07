"use client";

import { Check } from "lucide-react";

type Step = { id: string; title: string; optional?: boolean };

type Props = {
    steps: readonly Step[];
    current: number; // 0-based index
    onStepClick?: (index: number) => void;
};

export default function FormProgress({ steps, current, onStepClick }: Props) {
    const percent = Math.round(((current + 1) / steps.length) * 100);

    return (
        <div className="space-y-4">
            {/* Percentage bar (all screen sizes) */}
            <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-800">{steps[current].title}</span>
                    <span className="text-gray-500">
                        Step {current + 1} of {steps.length} · {percent}%
                    </span>
                </div>
                <div
                    role="progressbar"
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Job posting progress"
                    className="h-2 overflow-hidden rounded-full bg-gray-200"
                >
                    <div
                        className="h-full rounded-full bg-[#14533f] transition-all duration-300"
                        style={{ width: `${percent}%` }}
                    />
                </div>
            </div>

            {/* Numbered stepper (desktop only) */}
            <ol className="hidden items-start lg:flex">
                {steps.map((step, i) => {
                    const done = i < current;
                    const active = i === current;

                    return (
                        <li key={step.id} className="relative flex flex-1 flex-col items-center">
                            {i > 0 && (
                                <span
                                    aria-hidden="true"
                                    className={`absolute -left-1/2 top-4 h-0.5 w-full transition-colors duration-300 ${i <= current ? "bg-[#14533f]" : "bg-gray-200"
                                        }`}
                                />
                            )}

                            <button
                                type="button"
                                disabled={!done || !onStepClick}
                                onClick={() => onStepClick?.(i)}
                                aria-current={active ? "step" : undefined}
                                aria-label={`${step.title}${done ? " (completed)" : ""}`}
                                className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold transition-colors ${done
                                    ? "cursor-pointer border-[#14533f] bg-[#14533f] text-white"
                                    : active
                                        ? "border-[#14533f] bg-white text-[#14533f] ring-4 ring-[#14533f]/15"
                                        : "border-gray-300 bg-white text-gray-400"
                                    }`}
                            >
                                {done ? <Check className="h-4 w-4" /> : i + 1}
                            </button>

                            <span
                                className={`mt-2 text-center text-xs font-medium ${active ? "text-[#14533f]" : done ? "text-gray-700" : "text-gray-400"
                                    }`}
                            >
                                {step.title}
                            </span>
                            {step.optional && (
                                <span className="text-[10px] text-gray-400">Optional</span>
                            )}
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}