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
 * Premium Local-First 3D Satellite Terrain Map Style:
 * 1. Offline Natural Earth GeoJSON landmass & border base (NEVER blanks out!)
 * 2. Real Esri World Imagery satellite tiles (turquoise Maldives atolls, snow Alps, Western Ghats forests!)
 * 3. Real AWS Open Data Terrarium 3D elevation DEM for mountains & valleys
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
      exaggeration: 1.55,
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
          "line-color": "rgba(201, 184, 154, 0.5)",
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
  const lastJourneyIdRef = useRef<string>("");

  const countriesGeo = useMemo(() => {
    const topo = countriesAtlas as unknown as Parameters<typeof feature>[0] & {
      objects: { countries: Parameters<typeof feature>[1] };
    };
    return feature(topo, topo.objects.countries);
  }, []);

  const syncMarkersAndRoute = (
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

    const glowSrc = map.getSource("journey-route-glow") as maplibregl.GeoJSONSource | undefined;
    glowSrc?.setData({
      type: "Feature",
      properties: {},
      geometry: { type: "LineString", coordinates: activeCoords },
    });

    // Rebuild crisp stop markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = j.stops.map((s, idx) => {
      const el = document.createElement("button");
      el.type = "button";
      const active = idx === stopIdx;
      el.className =
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#f5f3ee] shadow-[0_6px_18px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all cursor-pointer";
      el.style.borderColor = active ? j.accentHex : "rgba(245,243,238,0.65)";
      el.style.background = active ? "rgba(16,24,32,0.95)" : "rgba(16,24,32,0.78)";
      el.style.transform = active ? "scale(1.14)" : "scale(0.94)";
      el.style.zIndex = active ? "20" : "10";
      el.innerHTML = `<span style="display:inline-block;width:7px;height:7px;border-radius:999px;background:${
        active ? j.accentHex : "#f5f3ee"
      }"></span>${s.day}. ${s.name}`;
      el.addEventListener("click", () => onSelectStop(idx));

      return new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([s.lon, s.lat])
        .addTo(map);
    });
  };

  // Initialize MapLibre ONCE
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: buildSatelliteTerrainStyle(countriesGeo),
      center: journey.overviewCenter,
      zoom: journey.overviewZoom,
      pitch: 56,
      bearing: 0,
      maxPitch: 75,
      attributionControl: false,
    });

    mapRef.current = map;
    map.addControl(
      new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }),
      "top-right"
    );

    map.on("load", () => {
      loadedRef.current = true;
      lastJourneyIdRef.current = journey.id;

      map.addSource("journey-route-full", {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } },
      });
      map.addLayer({
        id: "journey-route-full-line",
        type: "line",
        source: "journey-route-full",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#f5f3ee",
          "line-width": 2.5,
          "line-dasharray": [2, 2.5],
          "line-opacity": 0.55,
        },
      });

      // Soft outer glow layer for luminous cinematic route progression
      map.addSource("journey-route-glow", {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } },
      });
      map.addLayer({
        id: "journey-route-glow-line",
        type: "line",
        source: "journey-route-glow",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: {
          "line-color": "#c9b89a",
          "line-width": 11,
          "line-blur": 6,
          "line-opacity": 0.55,
        },
      });

      map.addSource("journey-route-active", {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: [] } },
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

      syncMarkersAndRoute(map, journey, activeIndex);
    });

    const ro = new ResizeObserver(() => map.resize());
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

  // GUARANTEED SINGLE-SOURCE-OF-TRUTH CAMERA + ROUTE SYNC
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !loadedRef.current) return;

    // Cancel any stale flight immediately so Maldives NEVER stays on South India!
    map.stop();
    syncMarkersAndRoute(map, journey, activeIndex);

    const isNewJourney = lastJourneyIdRef.current !== journey.id;
    lastJourneyIdRef.current = journey.id;

    // Update luminous glow accent per destination atmosphere
    if (map.getLayer("journey-route-glow-line")) {
      map.setPaintProperty("journey-route-glow-line", "line-color", journey.accentHex);
    }

    if (isNewJourney && !isPlaying) {
      // Fit the entire new journey region cleanly and IMMEDIATELY center on it!
      const bounds = new maplibregl.LngLatBounds();
      journey.stops.forEach((s) => bounds.extend([s.lon, s.lat]));
      map.fitBounds(bounds, {
        padding: { top: 70, bottom: 70, left: 70, right: 70 },
        maxZoom: Math.min(journey.overviewZoom + 0.8, 11.5),
        pitch: 56,
        duration: 1200,
      });
      return;
    }

    const stop = journey.stops[activeIndex] ?? journey.stops[0];
    map.flyTo({
      center: [stop.lon, stop.lat],
      zoom: stop.zoom,
      pitch: Math.max(stop.pitch, 52),
      bearing: stop.bearing,
      duration: 1650,
      essential: true,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [journey.id, activeIndex, isPlaying]);

  return (
    <div className="relative h-full w-full bg-[#0b1e26]">
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute bottom-2 right-2 rounded bg-[#101820]/75 px-2.5 py-0.5 text-[9.5px] text-[#b8c9cc]/90 backdrop-blur-sm">
        Esri Satellite · AWS 3D Terrain DEM · Natural Earth Base
      </div>
    </div>
  );
}
