"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useState } from "react";
import { useFormikContext } from "formik";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";

const PHNOM_PENH: [number, number] = [11.5564, 104.9282];

const pinIcon = L.divIcon({
    className: "",
    html: `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:#14533f;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);transform:rotate(-45deg)"></div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 22],
});

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
    useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
    return null;
}

async function reverseGeocode(lat: number, lng: number) {
    try {
        const res = await fetch(`https://photon.komoot.io/reverse?lat=${lat}&lon=${lng}&lang=en`);
        const data = await res.json();
        const p = data.features?.[0]?.properties;
        if (!p) throw new Error();
        const street = [p.housenumber, p.street].filter(Boolean).join(" ");
        const parts = [p.name, street, p.district, p.city, p.state, p.country].filter(Boolean);
        return [...new Set(parts)].join(", ");
    } catch {
        return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
}

type Props = {
    addressName?: string;
    latName?: string;
    lngName?: string;
};

export default function MapLocationPicker({
    addressName = "location",
    latName = "latitude",
    lngName = "longitude",
}: Props) {
    const { values, setFieldValue } = useFormikContext<Record<string, unknown>>();
    const [loading, setLoading] = useState(false);

    // The pin comes from Formik values, so resetForm() also clears it
    const lat = values[latName];
    const lng = values[lngName];
    const position: [number, number] | null =
        typeof lat === "number" && typeof lng === "number" ? [lat, lng] : null;

    async function handlePick(newLat: number, newLng: number) {
        setFieldValue(latName, newLat);
        setFieldValue(lngName, newLng);
        setLoading(true);
        const address = await reverseGeocode(newLat, newLng);
        setFieldValue(addressName, address);
        setLoading(false);
    }

    return (
        <div className="mt-4">
            <div className="relative z-0 overflow-hidden rounded-sm border border-gray-200">
                <MapContainer
                    center={position ?? PHNOM_PENH}
                    zoom={position ? 16 : 13}
                    className="h-80 w-full"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <ClickHandler onPick={handlePick} />
                    {position && (
                        <Marker
                            position={position}
                            icon={pinIcon}
                            draggable
                            eventHandlers={{
                                dragend: (e) => {
                                    const p = (e.target as L.Marker).getLatLng();
                                    handlePick(p.lat, p.lng);
                                },
                            }}
                        />
                    )}
                </MapContainer>
            </div>
        </div>
    );
}