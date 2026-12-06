import type { VehicleType } from '../types';

/**
 * Haversine Distance Formula implementation for precise campus geo-fencing.
 * Returns distance between two geographic coordinates in meters.
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) *
      Math.cos(phi2) *
      Math.sin(deltaLambda / 2) *
      Math.sin(deltaLambda / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

export interface GeoFenceResult {
  distanceMeters: number;
  isWithinFence: boolean;
  gateName: string;
}

const HALDWANI_HUBS: { keyword: string; lat: number; lng: number }[] = [
  { keyword: 'gate 1', lat: 29.2225, lng: 79.4395 },
  { keyword: 'main gate', lat: 29.2225, lng: 79.4395 },
  { keyword: 'gate 2', lat: 29.2238, lng: 79.4410 },
  { keyword: 'engineering', lat: 29.2238, lng: 79.4410 },
  { keyword: 'hostel', lat: 29.2210, lng: 79.4380 },
  { keyword: 'lamachaur', lat: 29.2268, lng: 79.4545 },
  { keyword: 'kusumkhera', lat: 29.2215, lng: 79.4895 },
  { keyword: 'mukhani', lat: 29.2195, lng: 79.5020 },
  { keyword: 'tikonia', lat: 29.2183, lng: 79.5130 },
  { keyword: 'railway', lat: 29.2144, lng: 79.5222 },
  { keyword: 'kathgodam', lat: 29.2667, lng: 79.5469 },
  { keyword: 'bus stand', lat: 29.2144, lng: 79.5222 },
];

const resolveHubCoords = (label: string): { lat: number; lng: number } => {
  const lower = label.toLowerCase();
  const match = HALDWANI_HUBS.find(hub => lower.includes(hub.keyword));
  return match ? { lat: match.lat, lng: match.lng } : { lat: 29.2225, lng: 79.4395 };
};

/**
 * Estimates route detour in km from Amrapali Gate 1 using Haversine distance.
 */
export function estimateHaldwaniDetourKm(from: string, _to: string): number {
  const gate1 = { lat: 29.2225, lng: 79.4395 };
  const origin = resolveHubCoords(from);
  const meters = calculateDistanceMeters(gate1.lat, gate1.lng, origin.lat, origin.lng);
  // Minimum 0.2 km campus pickup offset, capped cleanly for display
  return Math.max(0.2, Number((meters / 1000).toFixed(1)));
}

/**
 * Capped Fair Fuel-Cost Sharing guardrail (BuggyWala-inspired campus rule):
 * Fuel-cost sharing rates are split across the riders and driver.
 */
export function calculateFairFuelCapInr(
  vehicleType: VehicleType,
  distanceKm = 8,
  seatsOffered = 1,
): number {
  const ratePerKm =
    vehicleType === 'car'
      ? 8.5
      : vehicleType === 'buggy'
        ? 2.5
        : vehicleType === 'auto'
          ? 5.5
          : 4.5;
  const totalPoolCost = distanceKm * ratePerKm;
  const splitCount = Math.max(2, seatsOffered + 1);
  return Math.max(15, Math.ceil(totalPoolCost / splitCount));
}
