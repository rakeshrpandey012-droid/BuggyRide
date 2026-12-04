export interface OsrmRouteResult {
  coords: [number, number][];
  distanceKm: number;
  durationMin: number;
}

export interface PlaceSuggestion {
  label: string;
  lat: number;
  lng: number;
}

const DEFAULT_OSRM_BASE = 'https://router.project-osrm.org';

export async function fetchOsrmRoute(
  start: [number, number],
  end: [number, number]
): Promise<OsrmRouteResult | null> {
  const baseUrl =
    (import.meta.env.VITE_OSRM_BASE_URL as string | undefined)?.trim() ||
    DEFAULT_OSRM_BASE;

  try {
    const url = `${baseUrl}/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;
    const res = await fetch(url);
    if (!res.ok) return null;

    const data = (await res.json()) as {
      routes?: Array<{
        distance?: number;
        duration?: number;
        geometry?: { coordinates?: Array<[number, number]> };
      }>;
    };

    const route = data.routes?.[0];
    const rawCoords = route?.geometry?.coordinates;
    if (!rawCoords || rawCoords.length < 2) return null;

    return {
      coords: rawCoords.map(([lng, lat]) => [lat, lng]),
      distanceKm: Number((((route.distance ?? 0) / 1000)).toFixed(1)),
      durationMin: Math.max(1, Math.round((route.duration ?? 0) / 60)),
    };
  } catch {
    return null;
  }
}

export async function searchHaldwaniPlaces(
  query: string
): Promise<PlaceSuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      trimmed
    )}&bbox=79.40,29.15,79.60,29.30&limit=5`;
    const res = await fetch(url);
    if (!res.ok) return [];

    const data = (await res.json()) as {
      features?: Array<{
        geometry?: { coordinates?: [number, number] };
        properties?: { name?: string; street?: string; city?: string; state?: string };
      }>;
    };

    return (data.features || [])
      .map((feature) => {
        const coords = feature.geometry?.coordinates;
        const props = feature.properties;
        if (!coords || !props) return null;
        const parts = [props.name, props.street, props.city || 'Haldwani'].filter(Boolean);
        return {
          label: parts.join(', '),
          lat: coords[1],
          lng: coords[0],
        };
      })
      .filter((item): item is PlaceSuggestion => item !== null);
  } catch {
    return [];
  }
}
