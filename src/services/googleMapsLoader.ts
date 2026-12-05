// Lightweight, dependency-free Google Maps JavaScript API loader
// Falls back cleanly to Leaflet + OpenStreetMap when VITE_GOOGLE_MAPS_API_KEY is unset or fails auth.

export const GOOGLE_MAPS_API_KEY =
  (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || '';

export const isGoogleMapsConfigured = Boolean(
  GOOGLE_MAPS_API_KEY &&
    !GOOGLE_MAPS_API_KEY.includes('your_') &&
    GOOGLE_MAPS_API_KEY.length > 12
);

let loadPromise: Promise<boolean> | null = null;
let authFailed = false;

export interface GoogleMapsWindow extends Window {
  google?: {
    maps?: {
      Map: new (el: HTMLElement, opts: Record<string, unknown>) => {
        setCenter: (pos: { lat: number; lng: number }) => void;
        setZoom: (zoom: number) => void;
        setMapTypeId: (id: string) => void;
        setOptions: (opts: Record<string, unknown>) => void;
      };
      Marker: new (opts: Record<string, unknown>) => {
        setPosition: (pos: { lat: number; lng: number }) => void;
        setMap: (map: unknown) => void;
        addListener: (ev: string, fn: () => void) => void;
      };
      Polyline: new (opts: Record<string, unknown>) => {
        setPath: (path: Array<{ lat: number; lng: number }>) => void;
        setMap: (map: unknown) => void;
      };
      Circle: new (opts: Record<string, unknown>) => {
        setMap: (map: unknown) => void;
      };
      InfoWindow: new (opts: { content: string }) => {
        open: (opts: { anchor: unknown; map: unknown }) => void;
      };
      TrafficLayer: new () => {
        setMap: (map: unknown) => void;
      };
      SymbolPath?: {
        FORWARD_CLOSED_ARROW: unknown;
      };
    };
  };
  gm_authFailure?: () => void;
}

export function loadGoogleMapsApi(): Promise<boolean> {
  if (typeof window === 'undefined' || !isGoogleMapsConfigured || authFailed) {
    return Promise.resolve(false);
  }

  const gWin = window as GoogleMapsWindow;
  if (gWin.google?.maps?.Map) {
    return Promise.resolve(true);
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      resolve(ok);
    };

    const prevAuthFailure = gWin.gm_authFailure;
    gWin.gm_authFailure = () => {
      authFailed = true;
      loadPromise = null;
      if (typeof prevAuthFailure === 'function') prevAuthFailure();
      finish(false);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-buggyride-gmaps="true"]'
    );
    if (existing) {
      existing.addEventListener(
        'load',
        () => window.setTimeout(() => finish(Boolean(gWin.google?.maps?.Map) && !authFailed), 150),
        { once: true }
      );
      existing.addEventListener(
        'error',
        () => {
          loadPromise = null;
          finish(false);
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      GOOGLE_MAPS_API_KEY
    )}&v=weekly`;
    script.async = true;
    script.defer = true;
    script.dataset.buggyrideGmaps = 'true';

    const timeoutId = window.setTimeout(() => {
      finish(Boolean(gWin.google?.maps?.Map) && !authFailed);
    }, 8000);

    script.onload = () => {
      window.clearTimeout(timeoutId);
      // Give gm_authFailure a brief tick to fire if billing/key is invalid
      window.setTimeout(() => {
        finish(Boolean(gWin.google?.maps?.Map) && !authFailed);
      }, 150);
    };
    script.onerror = () => {
      window.clearTimeout(timeoutId);
      loadPromise = null;
      finish(false);
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}

export const GOOGLE_MAPS_DARK_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f172a' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#94a3b8' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1e293b' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#334155' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#065f46' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#020617' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#064e3b' }] },
];