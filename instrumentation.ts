// import type { Instrumentation } from "next";

// const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
// const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
// const DEDUPE_MS = 60_000;

// const recent = new Map<string, number>();

// const esc = (s: string) =>
//     s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// async function sendTelegram(text: string) {
//     if (!TOKEN || !CHAT_ID) return;
//     await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//             chat_id: CHAT_ID,
//             text: text.slice(0, 4000),
//             parse_mode: "HTML",
//         }),
//     }).catch(() => {});
// }

// export const onRequestError: Instrumentation.onRequestError = async (
//     error,
//     request,
//     context
// ) => {
//     const err = error instanceof Error ? error : (typeof error === "object" && error !== null && "message" in error ? (error as { message?: string; stack?: string }) : null);
//     const message = err?.message ?? (typeof error === "string" ? error : "Unknown error");
//     const path = request.path ?? "";

//     // Deduplicate the same error within 60 s
//     const key = `${message}|${path}`;
//     const now = Date.now();
//     if (now - (recent.get(key) ?? 0) < DEDUPE_MS) return;
//     recent.set(key, now);

//     const is404 = message.includes("NEXT_NOT_FOUND") || message.includes("404");
//     const icon = is404 ? "🔍" : "🚨";
//     const source = is404 ? "server-not-found" : `server-${context.routeType}`;
//     const stack = err?.stack ? String(err.stack).slice(0, 1500) : "";

//     const text =
//         `${icon} <b>${esc(source)}</b>\n` +
//         `<b>${esc(message.slice(0, 500))}</b>\n` +
//         (path ? `📍 ${esc(path)}\n` : "") +
//         `🗂 Route: ${esc(context.routePath ?? "")}\n` +
//         `⚙️ Type: ${esc(context.routeType)}\n` +
//         `🕒 ${new Date().toISOString()}\n` +
//         (stack && !is404 ? `\n<pre>${esc(stack)}</pre>` : "");

//     await sendTelegram(text);
// };

