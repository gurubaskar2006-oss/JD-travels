import * as THREE from "three";
import { feature, mesh } from "topojson-client";
import countriesAtlas from "world-atlas/countries-110m.json";

interface GeoFeature {
  id?: string | number;
  geometry: {
    type: string;
    coordinates: unknown;
  };
}

/**
 * Generates a transparent high-resolution equirectangular canvas texture containing:
 * - Subtle latitude/longitude graticule
 * - Accurate Natural Earth country coastlines
 * - Accurate Natural Earth internal international borders
 * - Soft highlight around India's border
 */
export function buildBordersTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  const project = (lon: number, lat: number): [number, number] => [
    ((lon + 180) / 360) * width,
    ((90 - lat) / 180) * height,
  ];

  // Subtle graticule lines every 30 degrees
  ctx.strokeStyle = "rgba(184, 201, 204, 0.14)";
  ctx.lineWidth = 0.8;
  for (let lon = -180; lon <= 180; lon += 30) {
    const [x] = project(lon, 0);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, y] = project(0, lat);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  const topo = countriesAtlas as unknown as Parameters<typeof mesh>[0] & {
    objects: { countries: Parameters<typeof mesh>[1] };
  };

  const drawMultiLineCoords = (lines: number[][][]) => {
    for (const line of lines) {
      if (!line.length) continue;
      ctx.beginPath();
      let prevX = 0;
      for (let i = 0; i < line.length; i++) {
        const [x, y] = project(line[i][0], line[i][1]);
        if (i === 0 || Math.abs(x - prevX) > width * 0.5) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        prevX = x;
      }
      ctx.stroke();
    }
  };

  // Country coastlines (crisp pearl outline)
  const landOutline = mesh(topo, topo.objects.countries, (a, b) => a === b);
  ctx.strokeStyle = "rgba(245, 243, 238, 0.58)";
  ctx.lineWidth = 1.4;
  if (landOutline.type === "MultiLineString") {
    drawMultiLineCoords(landOutline.coordinates as number[][][]);
  }

  // Country internal borders (refined champagne-mist lines)
  const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
  ctx.strokeStyle = "rgba(201, 184, 154, 0.58)";
  ctx.lineWidth = 1.05;
  if (borders.type === "MultiLineString") {
    drawMultiLineCoords(borders.coordinates as number[][][]);
  }

  // Softly highlight India border (ISO 3166-1 numeric code 356)
  const countriesGeo = feature(
    topo as unknown as Parameters<typeof feature>[0],
    topo.objects.countries as unknown as Parameters<typeof feature>[1]
  ) as unknown as { type: string; features?: GeoFeature[] };

  if (countriesGeo.type === "FeatureCollection" && countriesGeo.features) {
    const india = countriesGeo.features.find((f) => String(f.id) === "356");
    if (india) {
      ctx.strokeStyle = "rgba(201, 184, 154, 0.92)";
      ctx.lineWidth = 2.0;
      ctx.fillStyle = "rgba(201, 184, 154, 0.09)";

      const drawRing = (ring: number[][]) => {
        ctx.beginPath();
        ring.forEach(([lon, lat], i) => {
          const [x, y] = project(lon, lat);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      if (india.geometry.type === "Polygon") {
        (india.geometry.coordinates as number[][][]).forEach(drawRing);
      } else if (india.geometry.type === "MultiPolygon") {
        (india.geometry.coordinates as number[][][][]).forEach((poly) =>
          poly.forEach(drawRing)
        );
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
