"use client";

import dynamic from "next/dynamic";

// Leaflet touches `window`, so it must load on the client only
const JobLocationMap = dynamic(() => import("./JobLocationMapInner"), {
  ssr: false,
  loading: () => <div className="h-56 animate-pulse rounded-xl bg-slate-100" />,
});

export default JobLocationMap;