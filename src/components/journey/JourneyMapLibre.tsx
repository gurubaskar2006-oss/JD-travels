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
  isPlaying: boolean;
  onSelectStop: (idx: number) => void;
}

/**
 * Local-First 3D Satellite Terrain Map Style:
 * 1. Offline Natural Earth GeoJSON landmass & border base (NEVER blanks out!)
 * 2. Esri World Imagery satellite tiles (turquoise Maldives atolls, snow Alps, Western Ghats forests)
 * 3. AWS Open Data Terrarium 3D elevation DEM for mountain relief
 */
function buildSatelliteTerrainStyle(countriesGeo: unknown): maplibregl.StyleSpecification {
  return {
    version: 8,
    name: "JD 3D Satellite Terrain",
    sources: {
      "local-countries": {
        type: "geojson",
        data: countriesGeo as maplibregl.GeoJSONSourceSpecification["data"],
      },
      "esri-satellite": {
        type: "raster",
        tiles: [
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        ],
        tileSize: 256,
        maxzoom: 17,
        attribution: "Tiles © Esri, Earthstar Geographics",
      },
      "terrain-dem": {
        type: "raster-dem",
        tiles: [
          "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        ],
        tileSize: 256,
        maxzoom: 14,
        encoding: "terrarium",
      },
    },
    terrain: {
      source: "terrain-dem",
      exaggeration: 1.5,
    },
    layers: [
      {
        id: "ocean-bg",
        type: "background",
        paint: { "background-color": "#0b1e26" },
      },
      {
        id: "local-land-fill",
        type: "fill",
        source: "local-countries",
        paint: { "fill-color": "#163032" },
      },
      {
        id: "local-land-borders",
        type: "line",
        source: "local-countries",
        paint: {
          "line-color": "rgba(201, 184, 154, 0.55)",
          "line-width": 1.1,
        },
      },
      {
        id: "satellite-layer",
        type: "raster",
        source: "esri-satellite",
        paint: {
          "raster-opacity": 0.96,
          "raster-contrast": 0.08,
          "raster-saturation": 0.06,
          "raster-brightness-max": 0.92,
        },
      },
    ],
  };
}

/**
 * Rendered with key={journey.id} by JourneyEngine so every destination switch
 * mounts a clean, fresh MapLibre instance centered directly on THAT journey's
 * verified coordinates — eliminating ALL stale async closures & camera drift.
 */
export default function JourneyMapLibre({
  journey,
  activeIndex,
  isPlaying,
  onSelectStop,
}: JourneyMapLibreProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const loadedRef = useRef(false);
  const activeIndexRef = useRef(activeIndex);
  const onSelectStopRef = useRef(onSelectStop);

  activeIndexRef.current = activeIndex;
  onSelectStopRef.current = onSelectStop;

  const countriesGeo = useMemo(() => {
    const topo = countriesAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    return feature(topo, topo.objects.countries);
  }, []);

  const updateRouteAndMarkers = (map: maplibregl.Map, stopIdx: number) => {
    const activeCoords = journey.stops
      .slice(0, stopIdx + 1)
      .map((s) => [s.lon, s.lat] as [number, number]);

    const activeSrc = map.getSource("journey-route-active") as maplibregl.GeoJSONSource | undefined;
    activeSrc?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: activeCoords },
    });

    const glowSrc = map.getSource("journey-route-glow") as maplibregl.GeoJSONSource | undefined;
    glowSrc?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: activeCoords },
    });

    markersRef.current.forEach((marker, idx) => {
      const el = marker.getElement();
      const active = idx === stopIdx;
      el.style.borderColor = active ? journey.accentHex : "rgba(245,243,238,0.65)";
      el.style.background = active ? "rgba(16,24,32,0.96)" : "rgba(16,24,32,0.78)";
      el.style.transform = active ? "scale(1.14)" : "scale(0.94)";
      el.style.zIndex = active ? "20" : "10";
    });
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // Fresh bounds directly for THIS journey (never hardcoded South India!)
    const bounds = new maplibregl.LngLatBounds();
    journey.stops.forEach((s) => bounds.extend([s.lon, s.lat]));

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildSatelliteTerrainStyle(countriesGeo),
      center: journey.overviewCenter,
      zoom: journey.overviewZoom,
      pitch: 54,
      bearing: 0,
      maxPitch: 75,
      attributionControl: false,
    });

    mapRef.current = map;
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }),
      "top-right"
    );

    // Cancel stale unmount cleanly
    let disposed = false;

    map.on("load", () => {
      if (disposed) return;
      loadedRef.current = true;

      const fullCoords = journey.stops.map((s) => [s.lon, s.lat] as [number, number]);

      map.addSource("journey-route-full", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: fullCoords },
        },
      });
      map.addLayer({
        id: "journey-route-full-line",
        type: "line",
        source: "journey-route-full",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#f5f3ee",
          "line-width": 2.4,
          "line-dasharray": [2, 2.5],
          "line-opacity": 0.55,
        },
      });

      map.addSource("journey-route-glow", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: fullCoords.slice(0, 1) },
        },
      });
      map.addLayer({
        id: "journey-route-glow-line",
        type: "line",
        source: "journey-route-glow",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": journey.accentHex,
          "line-width": 11,
          "line-blur": 6,
          "line-opacity": 0.58,
        },
      });

      map.addSource("journey-route-active", {
        type: "geojson",
        data: {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: fullCoords.slice(0, 1) },
        },
      });
      map.addLayer({
        id: "journey-route-active-line",
        type: "line",
        source: "journey-route-active",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#f5f3ee",
          "line-width": 3.8,
          "line-opacity": 0.98,
        },
      });

      markersRef.current = journey.stops.map((s, idx) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className =
          "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#f5f3ee] shadow-[0_6px_18px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all cursor-pointer";
        el.innerHTML = `<span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:${journey.accentHex}"></span>${s.day}. ${s.name}`;
        el.addEventListener("click", () => onSelectStopRef.current(idx));

        return new maplibregl.Marker({ element: el, anchor: "bottom" })
          .setLngLat([s.lon, s.lat])
          .addTo(map);
      });

      updateRouteAndMarkers(map, activeIndexRef.current);

      // Fit cleanly to THIS journey's exact route bounds
      map.fitBounds(bounds, {
        padding: 72,
        maxZoom: Math.min(journey.overviewZoom + 0.9, 11.8),
        pitch: 54,
        duration: 0,
      });
    });

    const ro = new ResizeObserver(() => {
      if (!disposed) map.resize();
    });
    ro.observe(containerRef.current);

    return () => {
      disposed = true;
      ro.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
      loadedRef.current = false;
    };
  }, [journey, countriesGeo]);

  // Fly smoothly between stops INSIDE this single mounted journey
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;

    map.stop();
    updateRouteAndMarkers(map, activeIndex);

    const stop = journey.stops[activeIndex] ?? journey.stops[0];
    map.flyTo({
      center: [stop.lon, stop.lat],
      zoom: stop.zoom,
      pitch: Math.max(stop.pitch, 52),
      bearing: stop.bearing,
      duration: isPlaying ? 2000 : 1300,
      essential: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, isPlaying]);

  return (
    <div
      className="relative h-full w-full bg-[#0b1e26]"
      data-journey-id={journey.id}
      data-center-lng={journey.overviewCenter[0]}
      data-center-lat={journey.overviewCenter[1]}
    >
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-[#101820]/75 px-2.5 py-0.5 text-[9.5px] text-[#b8c9cc]/90 backdrop-blur-sm">
        Esri Satellite · AWS 3D DEM · Natural Earth Base
      </div>
    </div>
  );
}
