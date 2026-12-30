"use client";

import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import type { JourneyStop } from "@/data/keralaJourney";

interface KeralaMapLibreProps {
  stops: JourneyStop[];
  activeIndex: number;
  onSelectStop: (idx: number) => void;
}

const CAMERA_PRESETS: Array<{ zoom: number; pitch: number; bearing: number }> = [
  { zoom: 11.4, pitch: 52, bearing: -18 }, // Kochi coast
  { zoom: 11.8, pitch: 62, bearing: 26 },  // Munnar Western Ghats
  { zoom: 11.2, pitch: 58, bearing: -24 }, // Thekkady forest
  { zoom: 11.5, pitch: 48, bearing: 14 },  // Alleppey backwaters
  { zoom: 11.6, pitch: 50, bearing: -10 }, // Marari shoreline
];

export default function KeralaMapLibre({
  stops,
  activeIndex,
  onSelectStop,
}: KeralaMapLibreProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: containerRef.current,
        style: "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
        center: [76.72, 9.78],
        zoom: 8.6,
        pitch: 42,
        bearing: 0,
        attributionControl: false,
      });
    } catch {
      setMapError(true);
      return;
    }

    mapRef.current = map;

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: true }),
      "top-right"
    );

    map.on("error", () => {
      // Allow minor tile glitches without blanking an already loaded map
      if (!map.loaded()) {
        setMapError(true);
      }
    });

    map.on("load", () => {
      const coords = stops.map((s) => [s.lon, s.lat] as [number, number]);

      // Base full route (illustrative path)
      map.addSource("kerala-route-full", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: coords },
        },
      });

      map.addLayer({
        id: "kerala-route-full-line",
        type: "line",
        source: "kerala-route-full",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#163638",
          "line-width": 4,
          "line-dasharray": [2, 2],
          "line-opacity": 0.65,
        },
      });

      // Active highlighted traversed leg
      map.addSource("kerala-route-active", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: coords.slice(0, 1) },
        },
      });

      map.addLayer({
        id: "kerala-route-active-line",
        type: "line",
        source: "kerala-route-active",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#c9b89a",
          "line-width": 5,
          "line-opacity": 0.96,
        },
      });

      // Add clickable geographic markers
      markersRef.current = stops.map((s, idx) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className =
          "flex items-center gap-1.5 rounded-full border border-[#f5f3ee]/80 bg-[#101820]/90 px-2.5 py-1 text-[11px] font-semibold text-[#f5f3ee] shadow-lg backdrop-blur-md transition-transform hover:scale-105 cursor-pointer";
        el.innerHTML = `<span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:${
          idx === 0 ? "#c9b89a" : "#b8c9cc"
        }"></span>${s.day}. ${s.name}`;
        el.addEventListener("click", () => onSelectStop(idx));

        return new maplibregl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([s.lon, s.lat])
          .addTo(map);
      });

      setMapReady(true);
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [stops, onSelectStop]);

  // Smooth cinematic camera flight & route highlight whenever activeIndex changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const stop = stops[activeIndex];
    const preset = CAMERA_PRESETS[activeIndex] ?? { zoom: 11.2, pitch: 52, bearing: 0 };

    const activeSrc = map.getSource("kerala-route-active") as maplibregl.GeoJSONSource | undefined;
    if (activeSrc) {
      activeSrc.setData({
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: stops.slice(0, activeIndex + 1).map((s) => [s.lon, s.lat]),
        },
      });
    }

    // Highlight active pin style
    markersRef.current.forEach((marker, idx) => {
      const el = marker.getElement();
      const active = idx === activeIndex;
      el.style.borderColor = active ? "#c9b89a" : "rgba(245,243,238,0.6)";
      el.style.background = active ? "rgba(22,54,56,0.96)" : "rgba(16,24,32,0.82)";
      el.style.transform = active ? "scale(1.12)" : "scale(0.95)";
      el.style.zIndex = active ? "20" : "10";
    });

    map.flyTo({
      center: [stop.lon, stop.lat],
      zoom: preset.zoom,
      pitch: preset.pitch,
      bearing: preset.bearing,
      duration: 2100,
      essential: true,
    });
  }, [activeIndex, mapReady, stops]);

  if (mapError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#101820] p-6 text-center text-[#b8c9cc]">
        <p className="text-base font-semibold text-[#f5f3ee]">
          Live geographic map tiles could not be loaded
        </p>
        <p className="mt-1 max-w-sm text-xs">
          Check your network connection or use the day-by-day controls alongside this panel to explore the Kerala route.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-[#101820]/70 px-2 py-0.5 text-[9px] text-[#b8c9cc]/80 backdrop-blur-sm">
        © CARTO · © OpenStreetMap contributors · Illustrative route
      </div>
    </div>
  );
}
