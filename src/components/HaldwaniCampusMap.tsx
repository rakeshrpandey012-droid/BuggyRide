import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { subscribeToRideLocation } from '../services/liveTrackingService';
import { fetchOsrmRoute } from '../services/mapService';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  MapPin, 
  CheckCircle2
} from 'lucide-react';

// Real Haldwani Coordinates
const AMRAPALI_COORDS: [number, number] = [29.2225, 79.4395]; // Amrapali Univ Main Gate & Outer Bike Parking
const HALDWANI_CENTER: [number, number] = [29.2183, 79.5130]; // Tikonia Chouraha

// Route Polyline from Amrapali University along Kaladhungi Road to Haldwani Station & Kathgodam
const HALDWANI_ROUTE_COORDS: [number, number][] = [
  [29.2225, 79.4395], // Amrapali University Main Gate (Shiksha Nagar)
  [29.2245, 79.4470], // Kaladhungi Road stretch
  [29.2268, 79.4545], // Lamachaur Chowk
  [29.2250, 79.4720], // Kusumkhera Bypass
  [29.2215, 79.4895], // Kusumkhera Crossing
  [29.2195, 79.5020], // Mukhani Chauraha
  [29.2183, 79.5130], // Tikonia Chouraha (Central Haldwani)
  [29.2144, 79.5222], // Haldwani Railway Station & Bus Stand
];

// Fix Leaflet default icon paths for production Vite bundler
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (
  L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: () => string }
)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

interface HaldwaniCampusMapProps {
  initialMode?: 'campus' | 'city';
  height?: string;
  showSimControls?: boolean;
  activeRideId?: string;
  livePosition?: { lat: number; lng: number; heading?: number } | null;
}

export const HaldwaniCampusMap: React.FC<HaldwaniCampusMapProps> = ({
  initialMode = 'city',
  height = '420px',
  showSimControls = true,
  activeRideId,
  livePosition,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const animatedMarkerRef = useRef<L.Marker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [mapViewMode, setMapViewMode] = useState<'campus' | 'city'>(initialMode);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(0);
  const [osrmMeta, setOsrmMeta] = useState<{ distanceKm: number; durationMin: number } | null>(null);

  // 1. Initialize Map with configurable CartoDB Voyager / Dark Matter tiles
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const lightTileUrl =
      (import.meta.env.VITE_MAP_TILE_LIGHT as string | undefined)?.trim() ||
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    const darkTileUrl =
      (import.meta.env.VITE_MAP_TILE_DARK as string | undefined)?.trim() ||
      'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

    const getTileUrl = () =>
      document.documentElement.classList.contains('dark') ? darkTileUrl : lightTileUrl;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: initialMode === 'campus' ? AMRAPALI_COORDS : HALDWANI_CENTER,
        zoom: initialMode === 'campus' ? 16 : 13,
        zoomControl: false,
        attributionControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      const tileLayer = L.tileLayer(getTileUrl(), {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; OpenStreetMap &copy; CARTO',
      }).addTo(map);

      tileLayerRef.current = tileLayer;
      mapInstanceRef.current = map;
    }

    const observer = new MutationObserver(() => {
      tileLayerRef.current?.setUrl(getTileUrl());
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      observer.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [initialMode]);

  // 2. Render Layers & Markers based on mapViewMode
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing dynamic layers except tileLayer
    map.eachLayer((layer) => {
      if (layer !== tileLayerRef.current) {
        map.removeLayer(layer);
      }
    });

    if (mapViewMode === 'campus') {
      // Zoom to Amrapali Campus
      map.setView(AMRAPALI_COORDS, 16);

      // 120m Glowing Geo-Fence Circle with Radar Rotating Dashes around Main Gate
      L.circle(AMRAPALI_COORDS, {
        radius: 120,
        color: '#10B981',
        fillColor: '#10B981',
        fillOpacity: 0.18,
        weight: 2.5,
        dashArray: '8, 4',
        className: 'leaflet-radar-circle',
      }).addTo(map);

      // Main Gate Pin Marker with Concentric Pulsing Radar Rings
      const gateIcon = L.divIcon({
        className: 'custom-gate-pin',
        html: `
          <div style="position:relative; width:36px; height:36px; display:flex; align-items:center; justify-content:center;">
            <div style="position:absolute; inset:-8px; border-radius:50%; border:2px solid #10B981; animation:customPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; opacity:0.6;"></div>
            <div style="position:absolute; inset:-16px; border-radius:50%; border:1.5px solid #10B981; animation:customPing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; opacity:0.3; animation-delay:0.5s;"></div>
            <div style="background:#0F172A; color:#10B981; border:2px solid #10B981; border-radius:50%; width:36px; height:36px; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 15px rgba(16,185,129,0.5); position:relative; z-index:2;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const gateMarker = L.marker(AMRAPALI_COORDS, { icon: gateIcon }).addTo(map);
      gateMarker.bindPopup(`
        <div style="padding:10px; font-family:'Inter',sans-serif; max-width:220px;">
          <h4 style="font-weight:700; font-size:13px; margin:0 0 4px; color:#0F172A;">Amrapali Main Gate 1</h4>
          <p style="font-size:11px; margin:0 0 6px; color:#475569;">Outer Two-Wheeler Lot & Helmet Security Zone</p>
          <span style="display:inline-block; font-size:10px; font-weight:700; color:#065F46; background:#D1FAE5; padding:2px 8px; border-radius:9999px;">
            120m Geo-Fence Active ✓
          </span>
        </div>
      `).openPopup();

      // Student's simulated live location inside Geo-Fence (42m away)
      const studentCoords: [number, number] = [29.2222, 79.4398];
      const studentIcon = L.divIcon({
        className: 'custom-student-pin',
        html: `
          <div style="background:#10B981; color:#FFFFFF; border:2px solid #FFFFFF; border-radius:50%; width:28px; height:28px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 12px rgba(16,185,129,0.8); font-size:14px; animation:pulse 2s infinite;">
            📍
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const studentMarker = L.marker(studentCoords, { icon: studentIcon }).addTo(map);
      studentMarker.bindPopup(`
        <div style="padding:8px; font-family:'Inter',sans-serif;">
          <span style="font-size:11px; font-weight:700; color:#0F172A; display:block;">Your Live Location</span>
          <span style="font-size:10px; color:#10B981; font-weight:600;">42m from Main Gate — Eligible for 15-Min Helmet Pass</span>
        </div>
      `);

    } else {
      // Zoom out to Haldwani City Routes
      map.setView([29.2205, 79.4820], 13);

      // Draw Glowing Emerald Polyline (upgraded asynchronously via OSRM road geometry)
      const polyline = L.polyline(HALDWANI_ROUTE_COORDS, {
        color: '#10B981',
        weight: 5,
        opacity: 0.85,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(map);
      routePolylineRef.current = polyline;

      let cancelled = false;
      void fetchOsrmRoute(AMRAPALI_COORDS, [29.2144, 79.5222]).then((route) => {
        if (cancelled || !route || !routePolylineRef.current) return;
        routePolylineRef.current.setLatLngs(route.coords);
        setOsrmMeta({ distanceKm: route.distanceKm, durationMin: route.durationMin });
      });

      // Real Haldwani Waypoints
      const waypoints = [
        { name: 'Amrapali University (Main Gate)', coords: [29.2225, 79.4395] as [number, number], tag: 'Campus Hub', fare: 'Starting Point' },
        { name: 'Lamachaur Chowk', coords: [29.2268, 79.4545] as [number, number], tag: 'Hostel Route', fare: '₹15 split' },
        { name: 'Kusumkhera Crossing', coords: [29.2215, 79.4895] as [number, number], tag: 'Midpoint', fare: '₹25 split' },
        { name: 'Tikonia Chouraha (Central Haldwani)', coords: [29.2183, 79.5130] as [number, number], tag: 'City Market', fare: '₹30 split' },
        { name: 'Haldwani Railway Station & Bus Stand', coords: [29.2144, 79.5222] as [number, number], tag: 'Transit Terminus', fare: '₹35 split (9.4 km)' },
      ];

      waypoints.forEach((wp, idx) => {
        const isStart = idx === 0;
        const isEnd = idx === waypoints.length - 1;

        const iconHtml = isStart ? '🏫' : isEnd ? '🚉' : '📍';
        const bg = isStart ? '#10B981' : isEnd ? '#F59E0B' : '#0F172A';

        const customIcon = L.divIcon({
          className: 'city-waypoint-pin',
          html: `
            <div style="background:${bg}; color:#fff; border:2px solid #fff; border-radius:50%; width:30px; height:30px; display:flex; align-items:center; justify-content:center; box-shadow:0 3px 10px rgba(0,0,0,0.3); font-size:14px;">
              ${iconHtml}
            </div>
          `,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const marker = L.marker(wp.coords, { icon: customIcon }).addTo(map);
        marker.bindPopup(`
          <div style="padding:10px; font-family:'Inter',sans-serif; min-width:180px;">
            <span style="font-size:9px; font-weight:700; color:#10B981; text-transform:uppercase; letter-spacing:0.5px;">${wp.tag}</span>
            <h4 style="font-weight:700; font-size:12px; margin:2px 0 4px; color:#0F172A;">${wp.name}</h4>
            <p style="font-size:11px; margin:0; font-weight:600; color:#F59E0B;">${wp.fare}</p>
          </div>
        `);
      });

      // Animated Vehicle Marker
      const carIcon = L.divIcon({
        className: 'animated-car-pin',
        html: `
          <div class="buggy-heading-arrow" style="background:#0F172A; border:2px solid #10B981; border-radius:50%; width:34px; height:34px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 15px rgba(16,185,129,0.8); font-size:16px; transition:transform 0.3s ease;">
            🚗
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const initialPos = HALDWANI_ROUTE_COORDS[0];
      const animMarker = L.marker(initialPos, { icon: carIcon }).addTo(map);
      animMarker.bindPopup('<b>BuggyRide Active Pool:</b> En-route along Kaladhungi Road');
      animatedMarkerRef.current = animMarker;
    }
  }, [mapViewMode]);

  // 3. Smooth Ride Simulation along Haldwani Coordinates
  useEffect(() => {
    let animTimer: number | undefined;
    if (isSimulating && mapViewMode === 'city') {
      animTimer = window.setInterval(() => {
        setSimProgress((prev) => {
          if (prev >= 100) {
            setIsSimulating(false);
            return 100;
          }
          const next = prev + 1.25;

          const totalPoints = HALDWANI_ROUTE_COORDS.length;
          const floatIndex = (next / 100) * (totalPoints - 1);
          const baseIndex = Math.floor(floatIndex);
          const ratio = floatIndex - baseIndex;

          const p1 = HALDWANI_ROUTE_COORDS[baseIndex];
          const p2 = HALDWANI_ROUTE_COORDS[Math.min(baseIndex + 1, totalPoints - 1)];

          const currentLat = p1[0] + (p2[0] - p1[0]) * ratio;
          const currentLng = p1[1] + (p2[1] - p1[1]) * ratio;

          if (animatedMarkerRef.current) {
            animatedMarkerRef.current.setLatLng([currentLat, currentLng]);
          }

          return next;
        });
      }, 300);
    }
    return () => {
      if (animTimer !== undefined) window.clearInterval(animTimer);
    };
  }, [isSimulating, mapViewMode]);

  // 4. Smooth requestAnimationFrame Interpolation for Live GPS Updates
  useEffect(() => {
    const animateMarkerTo = (targetLat: number, targetLng: number, heading = 0) => {
      const marker = animatedMarkerRef.current;
      if (!marker) return;

      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }

      const startLatLng = marker.getLatLng();
      const startTime = performance.now();
      const durationMs = 1200;

      const el = marker.getElement()?.querySelector('.buggy-heading-arrow') as HTMLElement | null;
      if (el && Number.isFinite(heading)) {
        el.style.transform = `rotate(${Math.round(heading)}deg)`;
      }

      const step = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const lat = startLatLng.lat + (targetLat - startLatLng.lat) * eased;
        const lng = startLatLng.lng + (targetLng - startLatLng.lng) * eased;
        marker.setLatLng([lat, lng]);
        if (t < 1) {
          animFrameRef.current = window.requestAnimationFrame(step);
        } else {
          animFrameRef.current = null;
        }
      };

      animFrameRef.current = window.requestAnimationFrame(step);
    };

    if (livePosition && mapViewMode === 'city') {
      animateMarkerTo(livePosition.lat, livePosition.lng, livePosition.heading ?? 0);
    }

    if (!activeRideId) return;
    const unsubscribe = subscribeToRideLocation(activeRideId, (point) => {
      if (mapViewMode === 'city') {
        animateMarkerTo(point.lat, point.lng, point.heading);
      }
    });

    return () => {
      unsubscribe();
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [activeRideId, livePosition, mapViewMode]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#1F2937] shadow-lg bg-[#F8FAFC] dark:bg-[#090D16]">
      
      {/* Top Floating Viewport Control Bar */}
      <div className="absolute top-3 left-3 right-3 z-[1000] flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        
        {/* Mode Switcher Pill */}
        <div className="pointer-events-auto inline-flex items-center gap-1 p-1 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md rounded-xl border border-[#E2E8F0] dark:border-[#374151] shadow-md">
          <button
            type="button"
            onClick={() => setMapViewMode('campus')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              mapViewMode === 'campus'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span>🏫</span>
            <span className="hidden sm:inline">Amrapali Campus Geo-Fence</span>
            <span className="sm:hidden">Campus</span>
          </button>

          <button
            type="button"
            onClick={() => setMapViewMode('city')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              mapViewMode === 'city'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <span>🗺️</span>
            <span className="hidden sm:inline">Haldwani City Routes</span>
            <span className="sm:hidden">Haldwani</span>
          </button>
        </div>

        {/* Live Simulation Trigger (City Mode) */}
        {mapViewMode === 'city' && showSimControls && (
          <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 bg-white/90 dark:bg-[#111827]/90 backdrop-blur-md rounded-xl border border-[#E2E8F0] dark:border-[#374151] shadow-md">
            <button
              type="button"
              onClick={() => setIsSimulating(!isSimulating)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isSimulating
                  ? 'bg-amber-500 text-slate-900'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isSimulating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isSimulating ? 'Pause Ride' : 'Simulate Ride'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsSimulating(false);
                setSimProgress(0);
                if (animatedMarkerRef.current) {
                  animatedMarkerRef.current.setLatLng(HALDWANI_ROUTE_COORDS[0]);
                }
              }}
              className="p-1 rounded text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 cursor-pointer"
              title="Reset to Amrapali Gate"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {Math.round(simProgress)}%
            </span>
          </div>
        )}

        {/* Geo-Fence Badge (Campus Mode) */}
        {mapViewMode === 'campus' && (
          <div className="pointer-events-auto px-3 py-1 bg-emerald-50/90 dark:bg-emerald-950/90 backdrop-blur-md rounded-xl border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs font-bold flex items-center gap-1.5 shadow-md">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>120m Gate 1 Perimeter Active</span>
          </div>
        )}

      </div>

      {/* Leaflet Map Div */}
      <div 
        ref={mapContainerRef} 
        style={{ height, minHeight: '360px' }} 
        className="w-full z-10"
      />

      {/* Bottom Route Status Strip */}
      <div className="p-3 bg-white dark:bg-[#111827] border-t border-[#E2E8F0] dark:border-[#1F2937] flex flex-wrap items-center justify-between text-xs text-gray-600 dark:text-gray-300 gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            <strong>Primary Corridor:</strong> Amrapali University (Kaladhungi Rd) → Haldwani Station{' '}
            {osrmMeta
              ? `(${osrmMeta.distanceKm} km · ~${osrmMeta.durationMin} min via OSRM)`
              : '(9.4 km)'}
          </span>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-gray-400">
          <span>CARTO Voyager / Dark Matter</span>
          <span>•</span>
          <span className="text-emerald-600 dark:text-emerald-400">OSRM Road Routing</span>
        </div>
      </div>

    </div>
  );
};
