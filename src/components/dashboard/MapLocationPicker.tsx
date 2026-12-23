"use client";

import dynamic from "next/dynamic";

const MapLocationPicker = dynamic(() => import("./MapLocationPickerInner"), {
    ssr: false,
    loading: () => <div className="mt-4 h-80 animate-pulse rounded-sm bg-gray-100" />,
});

export default MapLocationPicker;
