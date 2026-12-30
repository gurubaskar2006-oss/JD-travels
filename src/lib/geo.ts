import * as THREE from "three";

export interface LatLon {
  lat: number;
  lon: number;
}

/**
 * Converts geographic latitude & longitude (degrees) into a 3D point on a sphere.
 * Aligns with standard equirectangular canvas projection where lon=0 faces +X and
 * India (~78°E) can be smoothly brought to the camera.
 */
export function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

/**
 * Computes a great-circle quadratic bezier curve between two lat/lon coordinates
 * lifted above the globe surface proportional to arc distance.
 */
export function createRouteCurve(
  from: LatLon,
  to: LatLon,
  radius: number,
  altitudeBoost = 0.24
): THREE.QuadraticBezierCurve3 {
  const start = latLonToVector3(from.lat, from.lon, radius);
  const end = latLonToVector3(to.lat, to.lon, radius);
  const distance = start.distanceTo(end);
  const mid = start
    .clone()
    .add(end)
    .multiplyScalar(0.5)
    .normalize()
    .multiplyScalar(radius + Math.max(0.08, distance * altitudeBoost));

  return new THREE.QuadraticBezierCurve3(start, mid, end);
}

/**
 * Region focus camera coordinates for the interactive 3D globe.
 */
export const REGION_CAMERA_TARGETS: Record<
  "all" | "south-india" | "india" | "international",
  { lat: number; lon: number; distance: number }
> = {
  all: { lat: 18, lon: 78, distance: 3.15 },
  "south-india": { lat: 11.2, lon: 77.6, distance: 2.38 },
  india: { lat: 23.5, lon: 79.2, distance: 2.85 },
  international: { lat: 19, lon: 68, distance: 3.7 },
};
