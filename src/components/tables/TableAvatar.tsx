import { useState } from "react";

const GRADIENTS = [
    "from-rose-400 to-orange-300",
    "from-amber-400 to-yellow-300",
    "from-emerald-400 to-teal-300",
    "from-sky-400 to-cyan-300",
    "from-indigo-400 to-blue-300",
    "from-violet-400 to-fuchsia-300",
];

function hashIndex(str: string, mod: number) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h % mod;
}

function getInitials(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

type TableAvatarProps = {
    src?: string | null;
    name?: string;
};

export function TableAvatar({ src, name = "" }: TableAvatarProps) {
    const [failed, setFailed] = useState(false);
    const hasImage = !!src && !failed;
    const gradient = GRADIENTS[hashIndex(name || "x", GRADIENTS.length)];

    return (
        <div className="group relative">
            <div className="h-11 w-11 overflow-hidden rounded-full shadow-sm ring-2 ring-white outline outline-1 outline-gray-200 transition-transform duration-200 group-hover:scale-105">
                {hasImage ? (
                    <img
                        src={src!}
                        alt={name ? `${name}'s profile picture` : "Profile picture"}
                        loading="lazy"
                        onError={() => setFailed(true)}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div
                        className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${gradient}`}
                        aria-label={name ? `${name} (no photo)` : "No photo"}
                    >
                        <span className="text-sm font-semibold tracking-wide text-white drop-shadow-sm">
                            {getInitials(name)}
                        </span>
                    </div>
                )}
            </div>

            {/* Hover preview (only when there's a real image) */}
            {hasImage && (
                <div className="pointer-events-none absolute left-1/2 top-full z-20 mt-2 hidden -translate-x-1/2 group-hover:block">
                    <img
                        src={src!}
                        alt=""
                        className="h-36 w-36 rounded-2xl object-cover shadow-xl ring-4 ring-white"
                    />
                </div>
            )}
        </div>
    );
}