"use client";

import { useEffect, useRef, useState, type DragEvent, type ChangeEvent } from "react";
import { FileUp, FileText, X } from "lucide-react";
import Swal from "sweetalert2";
import useExtractCV from "@/src/features/candidate/extract-cv/useExtractCV";
import { ExtractedCv } from "@/src/features/candidate/extract-cv/type";

const ACCEPTED_TYPES = [
    "application/pdf",
    "application/msword", // .doc
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // .docx
];
const ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const MAX_SIZE_MB = 5;
const SUCCESS_TOAST_MS = 3000;

const UPLOAD_SHARE = 40; // upload fills 0 → 40%
const READ_CEILING = 95; // reading eases toward 95%

// HTML shown inside the SweetAlert2 popup. The ids are used to update it while working.
const progressHtml = (fileName: string) => `
    <style>
        @keyframes cv-scan {
            0%   { transform: translate(-14px, -8px) rotate(-8deg); }
            25%  { transform: translate(14px, -4px)  rotate(6deg);  }
            50%  { transform: translate(10px, 12px)  rotate(-6deg); }
            75%  { transform: translate(-12px, 8px)  rotate(8deg);  }
            100% { transform: translate(-14px, -8px) rotate(-8deg); }
        }
        @keyframes cv-line {
            0%, 100% { opacity: .35; }
            50%      { opacity: 1; }
        }
        .cv-search { animation: cv-scan 2.4s ease-in-out infinite; }
        .cv-doc-line { animation: cv-line 1.2s ease-in-out infinite; }
    </style>
    <div class="text-left">
        <!-- Document + scanning magnifier -->
        <div class="relative mx-auto mb-5 flex h-24 w-24 items-center justify-center">
            <div class="flex h-20 w-16 flex-col justify-center gap-2 rounded-lg border-2 border-slate-200 bg-white px-3 shadow-sm">
                <span class="cv-doc-line block h-1.5 rounded bg-slate-300"></span>
                <span class="cv-doc-line block h-1.5 w-4/5 rounded bg-slate-300" style="animation-delay:.2s"></span>
                <span class="cv-doc-line block h-1.5 rounded bg-slate-300" style="animation-delay:.4s"></span>
                <span class="cv-doc-line block h-1.5 w-3/5 rounded bg-slate-300" style="animation-delay:.6s"></span>
            </div>
            <svg id="cv-search" class="cv-search absolute" width="40" height="40" viewBox="0 0 24 24"
                 fill="rgba(255,255,255,.75)" stroke="#07c4ec" stroke-width="2.4"
                 stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="7"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
        </div>

        <div class="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
            <span class="truncate">${fileName.replace(/[<>&"]/g, "")}</span>
        </div>
        <div class="mt-5 mb-1.5 flex items-center justify-between text-xs text-slate-500">
            <span id="cv-status">Sending the file…</span>
            <span id="cv-percent" class="font-medium text-slate-700">0%</span>
        </div>
        <div class="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
                id="cv-bar"
                class="h-full rounded-full bg-gradient-to-r from-[#07c4ec] to-[#71dd37]"
                style="width:0%; transition: width .3s ease-out"
            ></div>
        </div>
    </div>
`;

type Phase = "upload" | "read";

// Updates the popup DOM (title, status text, percent, bar)
const paintPopup = (pct: number, phase: Phase) => {
    const rounded = Math.min(100, Math.round(pct));

    const title = Swal.getTitle();
    if (title) {
        title.textContent = phase === "read" ? "Reading your CV" : "Uploading your CV";
    }

    const root = Swal.getHtmlContainer();
    const status = root?.querySelector<HTMLElement>("#cv-status");
    const percent = root?.querySelector<HTMLElement>("#cv-percent");
    const bar = root?.querySelector<HTMLElement>("#cv-bar");

    if (status) {
        status.textContent = phase === "read" ? "Extracting your details…" : "Sending the file…";
    }
    if (percent) percent.textContent = `${rounded}%`;
    if (bar) bar.style.width = `${rounded}%`;
};

interface CvDropzoneProps {
    onFileSelect?: (file: File | null) => void;
    onExtracted?: (data: ExtractedCv) => void;
}

export default function CvDropzone({ onFileSelect, onExtracted }: CvDropzoneProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const shownRef = useRef(0); // the percent currently shown (never goes backwards)

    const { extract, reset, data, loading, progress, error: extractError } = useExtractCV();

    const removeFile = () => {
        reset(); // aborts the request if it is still running and clears the Redux state
        setFile(null);
        setError(null);
        onFileSelect?.(null);
    };

    // 0. Clear leftover Redux state from a previous visit, so the old success toast
    //    or error popup does not fire again when the component mounts.
    useEffect(() => {
        reset();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // 1. Open the progress popup when loading starts. Close it immediately when loading ends.
    useEffect(() => {
        if (!loading) return;

        shownRef.current = 0;

        Swal.fire({
            title: "Uploading your CV",
            html: progressHtml(file?.name ?? ""),
            showConfirmButton: false,
            showCancelButton: true,
            cancelButtonText: "Cancel",
            cancelButtonColor: "#64748b",
            focusCancel: true,
            allowOutsideClick: false,
        }).then((result) => {
            // Only a real Cancel click or Esc counts. Closing from code has no dismiss reason.
            if (
                result.dismiss === Swal.DismissReason.cancel ||
                result.dismiss === Swal.DismissReason.esc
            ) {
                removeFile();
            }
        });

        return () => {
            // Close the progress popup right away (don't close an error popup that replaced it)
            if (Swal.getHtmlContainer()?.querySelector("#cv-bar")) Swal.close();
        };
    }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

    // 2. Move the bar while working:
    //    upload = real progress (0–40%), reading = slow ease toward 95%
    useEffect(() => {
        if (!loading) return;

        const tick = () => {
            const uploading = progress < 100;
            let next = shownRef.current;

            if (uploading) {
                next = Math.max(next, (progress / 100) * UPLOAD_SHARE);
            } else {
                // Start of the reading phase, then ease: fast at first, slower near the ceiling
                next = Math.max(next, UPLOAD_SHARE);
                next += (READ_CEILING - next) * 0.04;
            }

            shownRef.current = next;
            paintPopup(next, uploading ? "upload" : "read");
        };

        tick();
        const id = setInterval(tick, 150);
        return () => clearInterval(id);
    }, [loading, progress]);

    // 3. Success toast (immediately when the data arrives)
    useEffect(() => {
        if (loading || !data) return;

        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: "CV read successfully",
            showConfirmButton: false,
            timer: SUCCESS_TOAST_MS,
            timerProgressBar: true,
        });
    }, [loading, data]);

    // 4. Error popup
    useEffect(() => {
        if (!extractError) return;
        Swal.fire({
            icon: "error",
            title: "Could not read your CV",
            text: extractError,
            confirmButtonText: "Try again",
            confirmButtonColor: "#0f172a",
        });
        setFile(null);
        onFileSelect?.(null);
    }, [extractError]); // eslint-disable-line react-hooks/exhaustive-deps

    const validate = (f: File): string | null => {
        const ext = "." + f.name.split(".").pop()?.toLowerCase();
        const validType = ACCEPTED_TYPES.includes(f.type) || ACCEPTED_EXTENSIONS.includes(ext);
        if (!validType) return "Only PDF, DOC, or DOCX files are allowed.";
        if (f.size > MAX_SIZE_MB * 1024 * 1024) return `File must be smaller than ${MAX_SIZE_MB}MB.`;
        return null;
    };

    const handleFile = async (f: File | undefined) => {
        if (!f) return;
        const err = validate(f);
        if (err) {
            setError(err);
            setFile(null);
            reset();
            onFileSelect?.(null);
            return;
        }
        setError(null);
        setFile(f);
        onFileSelect?.(f);

        const result = await extract(f);
        if (result) {
            onExtracted?.(result);
        }
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files?.[0]);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleFile(e.target.files?.[0]);
        e.target.value = "";
    };

    return (
        <div className="w-full md:w-auto">
            <input
                ref={inputRef}
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={handleChange}
            />

            {file ? (
                <div
                    className="rounded-xl border-2 border-[#07c4ec]/60 bg-[#07c4ec]/5 px-5 py-3 text-sm"
                    aria-busy={loading}
                >
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 min-w-0">
                            <FileText className="w-5 h-5 shrink-0 text-[#07c4ec]" />
                            <span className="truncate text-gray-700">{file.name}</span>
                            <span className="shrink-0 text-xs text-gray-400">
                                {(file.size / 1024 / 1024).toFixed(2)} MB
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={removeFile}
                            aria-label={loading ? "Cancel and remove file" : "Remove file"}
                            className="cursor-pointer shrink-0 text-gray-400 hover:text-red-500"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    role="button"
                    tabIndex={0}
                    onClick={() => inputRef.current?.click()}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            inputRef.current?.click();
                        }
                    }}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`cursor-pointer flex w-full md:w-auto items-center justify-center gap-2 rounded-xl border-2 border-dashed px-5 py-3 text-sm transition-colors
                        ${isDragging
                            ? "border-[#07c4ec] bg-[#07c4ec]/10 text-[#07c4ec]"
                            : "border-gray-300 text-gray-500 hover:border-[#07c4ec]/60 hover:text-[#07c4ec]"
                        }`}
                >
                    <FileUp className="w-5 h-5" />
                    {isDragging ? "Drop it here" : "Drop your CV here"}
                </div>
            )}

            {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
            {!file && !error && (
                <p className="mt-2 text-xs text-gray-400">PDF, DOC, DOCX · max {MAX_SIZE_MB}MB</p>
            )}
        </div>
    );
}