"use client";

import { useEffect, useRef, useState } from "react";
import type { IconType } from "react-icons";
import {
    FaFacebook,
    FaGithub,
    FaInstagram,
    FaLinkedin,
    FaTelegram,
    FaTiktok,
    FaYoutube,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { FiChevronDown, FiPlus, FiTrash2, FiX } from "react-icons/fi";

type Platform = {
    key: string;
    label: string;
    Icon: IconType;
    color: string;
};

const PLATFORMS: Platform[] = [
    { key: "facebook", label: "Facebook", Icon: FaFacebook, color: "#1877F2" },
    { key: "linkedin", label: "LinkedIn", Icon: FaLinkedin, color: "#0A66C2" },
    { key: "github", label: "GitHub", Icon: FaGithub, color: "#181717" },
    { key: "telegram", label: "Telegram", Icon: FaTelegram, color: "#26A5E4" },
    { key: "instagram", label: "Instagram", Icon: FaInstagram, color: "#E4405F" },
    { key: "tiktok", label: "TikTok", Icon: FaTiktok, color: "#000000" },
    { key: "youtube", label: "YouTube", Icon: FaYoutube, color: "#FF0000" },
    { key: "x", label: "X (Twitter)", Icon: FaXTwitter, color: "#000000" },
];

type SocialLink = {
    id: string;
    platform: string;
    name: string;
    link: string;
};

export default function SocialMediaSection() {
    const [items, setItems] = useState<SocialLink[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [selected, setSelected] = useState<Platform | null>(null);
    const [name, setName] = useState("");
    const [link, setLink] = useState("");
    const [error, setError] = useState("");

    const dropdownRef = useRef<HTMLDivElement>(null);

    // close dropdown when clicking outside
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const resetForm = () => {
        setIsAdding(false);
        setDropdownOpen(false);
        setSelected(null);
        setName("");
        setLink("");
        setError("");
    };

    const handleSave = () => {
        if (!selected) return setError("Please select a platform.");
        if (!name.trim()) return setError("Please enter a name.");
        if (!link.trim()) return setError("Please enter a link.");

        const normalized = /^https?:\/\//i.test(link.trim()) ? link.trim() : `https://${link.trim()}`;
        try {
            new URL(normalized);
        } catch {
            return setError("Please enter a valid link.");
        }

        setItems((prev) => [
            ...prev,
            { id: crypto.randomUUID(), platform: selected.key, name: name.trim(), link: normalized },
        ]);
        resetForm();
    };

    const handleDelete = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id));

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-indigo-500">Social Media</h2>
                <button
                    type="button"
                    onClick={() => (isAdding ? resetForm() : setIsAdding(true))}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-500 hover:bg-indigo-200 transition"
                    aria-label={isAdding ? "Cancel" : "Add social media"}
                >
                    {isAdding ? <FiX size={18} /> : <FiPlus size={18} />}
                </button>
            </div>

            {/* Add form */}
            {isAdding && (
                <div className="mb-4 rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-4">
                    {/* Platform dropdown with logos */}
                    <div className="relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setDropdownOpen((o) => !o)}
                            className="flex w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-3 text-left hover:border-indigo-400 transition"
                        >
                            {selected ? (
                                <span className="flex items-center gap-3">
                                    <selected.Icon size={22} color={selected.color} />
                                    <span>{selected.label}</span>
                                </span>
                            ) : (
                                <span className="text-gray-400">Select platform</span>
                            )}
                            <FiChevronDown
                                className={`transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                            />
                        </button>

                        {dropdownOpen && (
                            <ul className="absolute z-20 mt-2 max-h-64 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                                {PLATFORMS.map((p) => (
                                    <li key={p.key}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelected(p);
                                                setDropdownOpen(false);
                                                setError("");
                                            }}
                                            className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-indigo-50 transition"
                                        >
                                            <p.Icon size={22} color={p.color} />
                                            <span>{p.label}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Two inputs appear after a platform is selected */}
                    {selected && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Name (e.g. Dea Sambo)"
                                className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                            />
                            <input
                                type="url"
                                value={link}
                                onChange={(e) => setLink(e.target.value)}
                                placeholder="Link (e.g. https://facebook.com/...)"
                                className="rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
                            />
                        </div>
                    )}

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={resetForm}
                            className="rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-200 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleSave}
                            className="rounded-lg bg-indigo-500 px-5 py-2 font-semibold text-white hover:bg-indigo-600 transition"
                        >
                            Save
                        </button>
                    </div>
                </div>
            )}

            {/* Saved list */}
            {items.length === 0 && !isAdding ? (
                <p className="text-gray-400 text-sm">No social media added yet.</p>
            ) : (
                <ul className="divide-y divide-gray-200">
                    {items.map((item) => {
                        const p = PLATFORMS.find((x) => x.key === item.platform);
                        return (
                            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    {p && <p.Icon size={28} color={p.color} className="shrink-0" />}
                                    <div className="min-w-0">
                                        <p className="font-semibold truncate">{item.name}</p>
                                        <a
                                            href={item.link}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block truncate text-sm text-indigo-500 hover:underline"
                                        >
                                            {item.link}
                                        </a>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(item.id)}
                                    className="text-gray-400 hover:text-red-500 transition"
                                    aria-label="Delete"
                                >
                                    <FiTrash2 size={18} />
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}