"use client";

import { useEffect, useMemo, useRef } from "react";
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { feature } from "topojson-client";
import countriesAtlas from "world-atlas/countries-110m.json";
import type { JourneyDefinition } from "@/data/journeys";

interface JourneyMapLibreProps {
  journey: JourneyDefinition;
  activeIndex: number;
  onSelectStop: (idx: number) => void;
}

/**
 * Self-contained local-first MapLibre style:
 * 1. Always renders instant offline Natural Earth coastlines & country polygons (ZERO blank screen!)
 * 2. Smoothly layers real OpenStreetMap raster tiles on top when network is available.
 */
function buildHybridStyle(countriesGeo: unknown): maplibregl.StyleSpecification {
  return {
    version: 8,
    name: "JD Local-First Hybrid Atlas",
    sources: {
      "local-countries": {
        type: "geojson",
        data: countriesGeo as maplibregl.GeoJSONSourceSpecification["data"],
      },
      "osm-tiles": {
        type: "raster",
        tiles: [
          "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
          "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
        ],
        tileSize: 256,
        attribution: "© OpenStreetMap contributors",
      },
    },
    layers: [
      {
        id: "ocean-bg",
        type: "background",
        paint: { "background-color": "#0e222b" },
      },
      {
        id: "local-land-fill",
        type: "fill",
        source: "local-countries",
        paint: { "fill-color": "#1a383a" },
      },
      {
        id: "local-land-borders",
        type: "line",
        source: "local-countries",
        paint: {
          "line-color": "rgba(201, 184, 154, 0.45)",
          "line-width": 1.1,
        },
      },
      {
        id: "osm-raster-overlay",
        type: "raster",
        source: "osm-tiles",
        minzoom: 0,
        maxzoom: 19,
        paint: {
          "raster-opacity": 0.9,
          "raster-saturation": -0.25,
          "raster-contrast": 0.08,
          "raster-brightness-max": 0.88,
        },
      },
    ],
  };
}

export default function JourneyMapLibre({
  journey,
  activeIndex,
  onSelectStop,
}: JourneyMapLibreProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const loadedRef = useRef(false);

  const countriesGeo = useMemo(() => {
    const topo = countriesAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    return feature(topo, topo.objects.countries);
  }, []);

  // Initialize MapLibre ONCE
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildHybridStyle(countriesGeo),
      center: journey.overviewCenter,
      zoom: journey.overviewZoom,
      pitch: 38,
      bearing: 0,
      attributionControl: false,
    });

    mapRef.current = map;
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: true }),
      "top-right"
    );

    map.on("load", () => {
      loadedRef.current = true;
      map.addSource("journey-route-full", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: [] },
        },
      });
      map.addLayer({
        id: "journey-route-full-line",
        type: "line",
        source: "journey-route-full",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#101820",
          "line-width": 4.5,
          "line-dasharray": [2, 2],
          "line-opacity": 0.68,
        },
      });

      map.addSource("journey-route-active", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: [] },
        },
      });
      map.addLayer({
        id: "journey-route-active-line",
        type: "line",
        source: "journey-route-active",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#c9b89a",
          "line-width": 5,
          "line-opacity": 0.96,
        },
      });

      // Trigger initial journey sync
      syncJourneyData(map, journey, activeIndex);
    });

    // ResizeObserver prevents clipped maps on orientation/viewport shifts
    const ro = new ResizeObserver(() => {
      map.resize();
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncJourneyData = (
    map: maplibregl.Map,
    j: JourneyDefinition,
    stopIdx: number
  ) => {
    const fullCoords = j.stops.map((s) => [s.lon, s.lat] as [number, number]);
    const activeCoords = j.stops
      .slice(0, stopIdx + 1)
      .map((s) => [s.lon, s.lat] as [number, number]);

    const fullSrc = map.getSource("journey-route-full") as maplibregl.GeoJSONSource | undefined;
    fullSrc?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: fullCoords },
    });

    const activeSrc = map.getSource("journey-route-active") as maplibregl.GeoJSONSource | undefined;
    activeSrc?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: activeCoords },
    });

    // Rebuild markers cleanly for current journey
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = j.stops.map((s, idx) => {
      const el = document.createElement("button");
      el.type = "button";
      const active = idx === stopIdx;
      el.className =
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#f5f3ee] shadow-lg backdrop-blur-md transition-transform cursor-pointer";
      el.style.borderColor = active ? "#c9b89a" : "rgba(245,243,238,0.65)";
      el.style.background = active ? "rgba(22,54,56,0.96)" : "rgba(16,24,32,0.85)";
      el.style.transform = active ? "scale(1.12)" : "scale(0.95)";
      el.style.zIndex = active ? "20" : "10";
      el.innerHTML = `<span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:${
        active ? "#c9b89a" : "#b8c9cc"
      }"></span>${s.day}. ${s.name}`;
      el.addEventListener("click", () => onSelectStop(idx));

      return new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([s.lon, s.lat])
        .addTo(map);
    });
  };

  // Sync markers, route & flyTo when journey or activeIndex changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;

    syncJourneyData(map, journey, activeIndex);
    const stop = journey.stops[activeIndex] ?? journey.stops[0];

    map.flyTo({
      center: [stop.lon, stop.lat],
      zoom: stop.zoom,
      pitch: stop.pitch,
      bearing: stop.bearing,
      duration: 1850,
      essential: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journey, activeIndex]);

  return (
    <div className="relative h-full w-full bg-[#0e222b]">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-[#101820]/75 px-2 py-0.5 text-[9px] text-[#b8c9cc]/85 backdrop-blur-sm">
        Natural Earth Base + © OpenStreetMap · Illustrative route
      </div>
    </div>
  );
}
