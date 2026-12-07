"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Box,
  Button,
  Typography,
  Chip,
  Collapse,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  WarningAmberRounded,
  ReplayRounded,
  HomeRounded,
  BugReportRounded,
  ContentCopyRounded,
  CheckRounded,
  KeyboardArrowDownRounded,
  KeyboardArrowUpRounded,
  HelpOutlineRounded,
} from "@mui/icons-material";
import { reportError } from "@/src/lib/reportError";

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);

  useEffect(() => {
    reportError(error, null, { source: "locale-error-boundary" });
  }, [error]);

  const handleCopyDigest = () => {
    if (!error.digest) return;
    navigator.clipboard.writeText(error.digest);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setIsRetrying(true);
    reset();
    setTimeout(() => setIsRetrying(false), 1000);
  };

  return (
    <Box className="relative flex min-h-[85vh] w-full items-center justify-center px-4 py-12">
      {/* Ambient background glow */}
      <Box className="pointer-events-none absolute -top-16 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-gradient-to-br from-[#07c4ec]/20 to-[#71dd37]/20 blur-3xl" />

      <Box className="mx-auto flex w-full max-w-xl flex-col items-center text-center">
        {/* Custom Error Illustration */}
        <Box className="relative mb-6 h-52 w-52 sm:h-60 sm:w-60">
          <svg
            viewBox="0 0 240 240"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-full drop-shadow-md"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="muiErrGrad" x1="20" y1="20" x2="220" y2="220" gradientUnits="userSpaceOnUse">
                <stop stopColor="#07c4ec" />
                <stop offset="1" stopColor="#71dd37" />
              </linearGradient>
              <linearGradient id="muiErrSoft" x1="0" y1="0" x2="240" y2="240" gradientUnits="userSpaceOnUse">
                <stop stopColor="#07c4ec" stopOpacity="0.15" />
                <stop offset="1" stopColor="#71dd37" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="muiErrCoral" x1="100" y1="40" x2="160" y2="100" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f87171" />
                <stop offset="1" stopColor="#ef4444" />
              </linearGradient>
            </defs>

            {/* Ambient background circles */}
            <circle cx="120" cy="120" r="95" fill="url(#muiErrSoft)" />
            <circle cx="120" cy="120" r="75" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Monitor / Screen Base & Stand */}
            <rect x="96" y="172" width="48" height="8" rx="4" fill="#cbd5e1" />
            <path d="M112 152H128V172H112V152Z" fill="#94a3b8" />
            <rect
              x="52"
              y="56"
              width="136"
              height="100"
              rx="12"
              fill="#ffffff"
              stroke="#e2e8f0"
              strokeWidth="2"
            />

            {/* Monitor Header */}
            <path d="M53 68C53 62.4772 57.4772 58 63 58H177C182.523 58 187 62.4772 187 68V76H53V68Z" fill="#f8fafc" />
            <circle cx="68" cy="67" r="3" fill="#ef4444" />
            <circle cx="78" cy="67" r="3" fill="#f59e0b" />
            <circle cx="88" cy="67" r="3" fill="#10b981" />

            {/* Broken Waveform */}
            <path
              d="M72 118L92 118L104 96L116 134L128 108L138 122L168 122"
              stroke="url(#muiErrGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Floating Warning Badge */}
            <g transform="translate(146, 42)">
              <rect width="46" height="46" rx="14" fill="#ffffff" stroke="#fee2e2" strokeWidth="2" />
              <circle cx="23" cy="23" r="16" fill="url(#muiErrCoral)" />
              <path
                d="M23 14V23M23 28H23.01"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Sparkles */}
            <circle cx="48" cy="48" r="3" fill="#07c4ec" />
            <circle cx="196" cy="120" r="2.5" fill="#71dd37" />
            <circle cx="184" cy="176" r="3" fill="#07c4ec" opacity="0.6" />
          </svg>
        </Box>

        {/* Status Chip */}
        <Chip
          icon={<WarningAmberRounded className="!text-red-600 text-sm" />}
          label="Application Error"
          size="small"
          className="!mb-3 !border-red-200 !bg-red-50 !text-red-700 !font-semibold"
          variant="outlined"
        />

        {/* Main Heading */}
        <Typography variant="h4" component="h1" className="!font-bold !text-gray-900 !tracking-tight text-2xl sm:text-3xl">
          Something went wrong!
        </Typography>

        {/* Description */}
        <Typography variant="body1" className="!mt-3 !max-w-md !text-gray-600 text-sm sm:text-base">
          An unexpected error occurred while loading this page. Our team has already received an automatic telemetry report.
        </Typography>

        {/* Digest Reference */}
        {error.digest && (
          <Paper
            variant="outlined"
            className="!mt-4 !inline-flex !items-center !gap-2 !border-gray-200 !bg-gray-50/80 !px-3 !py-1 !rounded-lg text-xs"
          >
            <span className="font-medium text-gray-500">Error ID:</span>
            <code className="font-mono text-gray-800">{error.digest}</code>
            <Tooltip title={copied ? "Copied!" : "Copy Error ID"}>
              <IconButton size="small" onClick={handleCopyDigest} className="!p-0.5 !text-gray-500 hover:!text-gray-800">
                {copied ? <CheckRounded className="!text-sm !text-emerald-600" /> : <ContentCopyRounded className="!text-sm" />}
              </IconButton>
            </Tooltip>
          </Paper>
        )}

        {/* Action Buttons using MUI Button with Tailwind CSS styling */}
        <Box className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="contained"
            disableElevation
            onClick={handleReset}
            disabled={isRetrying}
            startIcon={<ReplayRounded className={isRetrying ? "animate-spin" : ""} />}
            className="!rounded-xl !bg-gradient-to-r !from-[#07c4ec] !to-[#71dd37] !px-6 !py-2.5 !text-sm !font-semibold !normal-case !text-white shadow hover:!opacity-95"
          >
            {isRetrying ? "Reloading..." : "Try Again"}
          </Button>

          <Button
            component={Link}
            href="/"
            variant="outlined"
            startIcon={<HomeRounded className="!text-gray-500" />}
            className="!rounded-xl !border-gray-200 !bg-white !px-5 !py-2.5 !text-sm !font-semibold !normal-case !text-gray-700 shadow-sm hover:!bg-gray-50 hover:!text-gray-900 hover:!border-gray-300"
          >
            Back to Home
          </Button>
        </Box>

        {/* Collapsible Error Diagnostic Details */}
        <Box className="mt-8 w-full max-w-lg border-t border-gray-100 pt-6">
          <Button
            onClick={() => setShowDetails(!showDetails)}
            size="small"
            startIcon={<BugReportRounded className="!text-sm" />}
            endIcon={showDetails ? <KeyboardArrowUpRounded className="!text-sm" /> : <KeyboardArrowDownRounded className="!text-sm" />}
            className="!text-xs !font-medium !normal-case !text-gray-500 hover:!text-gray-800"
          >
            {showDetails ? "Hide technical diagnostic" : "Show technical diagnostic"}
          </Button>

          <Collapse in={showDetails}>
            <Paper className="!mt-3 !overflow-hidden !rounded-xl !border !border-gray-800 !bg-gray-900 !p-4 !text-left shadow-inner">
              <Box className="flex items-center justify-between border-b border-gray-800 pb-2 text-[11px] text-gray-400">
                <span>Diagnostic Information</span>
                {error.digest && <span>Reference: {error.digest}</span>}
              </Box>
              <pre className="mt-2.5 max-h-48 overflow-auto font-mono text-xs text-rose-300">
                {error.message || "An unknown error was encountered."}
                {error.stack && `\n\n${error.stack}`}
              </pre>
            </Paper>
          </Collapse>
        </Box>

        {/* Help footer */}
        <Box className="mt-6 flex items-center justify-center gap-1.5 text-xs text-gray-400">
          <HelpOutlineRounded className="!text-sm" />
          <Typography variant="caption" className="!text-gray-400">
            If the issue persists, please reach out to customer support.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
