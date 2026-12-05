import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { subscribeToRideLocation } from '../services/liveTrackingService';
import { fetchOsrmRoute } from '../services/mapService';
import {
  GOOGLE_MAPS_DARK_STYLE,
  isGoogleMapsConfigured,
  loadGoogleMapsApi,
  type GoogleMapsWindow,
} from '../services/googleMapsLoader';
import {
  Play,
  Pause,
  RotateCcw,
  MapPin,
  CheckCircle2,
  Compass,
  Navigation,
  LocateFixed,
  Layers,
} from 'lucide-react';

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

const HALDWANI_WAYPOINTS = [
  {
    name: 'Amrapali University (Main Gate)',
    coords: [29.2225, 79.4395] as [number, number],
    tag: 'Campus Hub',
    fare: 'Starting Point',
  },
  {
    name: 'Lamachaur Chowk',
    coords: [29.2268, 79.4545] as [number, number],
    tag: 'Hostel Route',
    fare: '₹15 split',
  },
  {
    name: 'Kusumkhera Crossing',
    coords: [29.2215, 79.4895] as [number, number],
    tag: 'Midpoint',
    fare: '₹25 split',
  },
  {
    name: 'Tikonia Chouraha (Central Haldwani)',
    coords: [29.2183, 79.5130] as [number, number],
    tag: 'City Market',
    fare: '₹30 split',
  },
  {
    name: 'Haldwani Railway Station & Bus Stand',
    coords: [29.2144, 79.5222] as [number, number],
    tag: 'Transit Terminus',
    fare: '₹35 split (9.4 km)',
  },
];

const SAFE_LIGHT_TILE = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const SAFE_DARK_TILE = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
const OSM_FALLBACK_TILE = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

function sanitizeTileUrl(envUrl: string | undefined, fallback: string): string {
  const trimmed = envUrl?.trim();
  if (!trimmed) return fallback;
  const isCartoTemplate =
    /^https:\/\/\{s\}\.basemaps\.cartocdn\.com\/rastertiles\/(?:voyager|dark_all)\/\{z\}\/\{x\}\/\{y\}\{r\}\.png$/i.test(
      trimmed
    );
  const isOsmTemplate =
    /^https:\/\/tile\.openstreetmap\.org\/\{z\}\/\{x\}\/\{y\}\.png$/i.test(trimmed);
  return isCartoTemplate || isOsmTemplate ? trimmed : fallback;
}

function interpolateRoutePoint(progressPercent: number): [number, number] {
  const clamped = Math.max(0, Math.min(100, progressPercent));
  const totalPoints = HALDWANI_ROUTE_COORDS.length;
  const floatIndex = (clamped / 100) * (totalPoints - 1);
  const baseIndex = Math.floor(floatIndex);
  const ratio = floatIndex - baseIndex;

  const p1 = HALDWANI_ROUTE_COORDS[baseIndex];
  const p2 = HALDWANI_ROUTE_COORDS[Math.min(baseIndex + 1, totalPoints - 1)];

  return [
    p1[0] + (p2[0] - p1[0]) * ratio,
    p1[1] + (p2[1] - p1[1]) * ratio,
  ];
}

interface HaldwaniCampusMapProps {
  initialMode?: 'campus' | 'city';
  height?: string;
  showSimControls?: boolean;
  activeRideId?: string;
  livePosition?: { lat: number; lng: number; heading?: number } | null;
}

type GoogleMapsApiNamespace = NonNullable<NonNullable<GoogleMapsWindow['google']>['maps']>;

export const HaldwaniCampusMap: React.FC<HaldwaniCampusMapProps> = ({
  initialMode = 'city',
  height = '420px',
  showSimControls = true,
  activeRideId,
  livePosition,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const gmapsContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const animatedMarkerRef = useRef<L.Marker | null>(null);
  const userGpsMarkerRef = useRef<L.CircleMarker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Google Maps refs
  const gMapRef = useRef<InstanceType<GoogleMapsApiNamespace['Map']> | null>(null);
  const gVehicleMarkerRef = useRef<InstanceType<GoogleMapsApiNamespace['Marker']> | null>(null);
  const gUserGpsMarkerRef = useRef<InstanceType<GoogleMapsApiNamespace['Marker']> | null>(null);
  const gTrafficLayerRef = useRef<InstanceType<GoogleMapsApiNamespace['TrafficLayer']> | null>(null);

  const [mapEngine, setMapEngine] = useState<'leaflet' | 'google'>('leaflet');
  const [showTraffic, setShowTraffic] = useState(false);
  const [mapType, setMapType] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [tileProviderLabel, setTileProviderLabel] = useState<string>('CARTO + OSM');
  const [mapViewMode, setMapViewMode] = useState<'campus' | 'city'>(initialMode);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(0);
  const [osrmMeta, setOsrmMeta] = useState<{ distanceKm: number; durationMin: number } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const setVehiclePosition = (lat: number, lng: number) => {
    if (mapEngine === 'google' && gVehicleMarkerRef.current) {
      gVehicleMarkerRef.current.setPosition({ lat, lng });
    } else if (animatedMarkerRef.current) {
      animatedMarkerRef.current.setLatLng([lat, lng]);
    }
  };

  // 0. Probe Google Maps availability if configured
  useEffect(() => {
    if (!isGoogleMapsConfigured) return;
    let mounted = true;
    void loadGoogleMapsApi().then((ready) => {
      if (mounted && ready) {
        setMapEngine('google');
        setTileProviderLabel('Google Maps Live');
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  // 1A. Initialize Google Maps instance when engine === 'google' or view mode changes
  useEffect(() => {
    if (mapEngine !== 'google' || !gmapsContainerRef.current) return;
    const gMaps = (window as GoogleMapsWindow).google?.maps;
    if (!gMaps?.Map) return;

    const isDark = document.documentElement.classList.contains('dark');
    const center =
      mapViewMode === 'campus'
        ? { lat: AMRAPALI_COORDS[0], lng: AMRAPALI_COORDS[1] }
        : { lat: 29.2205, lng: 79.482 };

    const gMap = new gMaps.Map(gmapsContainerRef.current, {
      center,
      zoom: mapViewMode === 'campus' ? 16 : 13,
      mapTypeId: mapType,
      disableDefaultUI: false,
      streetViewControl: true,
      fullscreenControl: true,
      mapTypeControl: false,
      styles: isDark && mapType === 'roadmap' ? GOOGLE_MAPS_DARK_STYLE : undefined,
    });
    gMapRef.current = gMap;

    const trafficLayer = new gMaps.TrafficLayer();
    gTrafficLayerRef.current = trafficLayer;
    if (showTraffic) {
      trafficLayer.setMap(gMap);
    }

    let cancelled = false;

    if (mapViewMode === 'campus') {
      new gMaps.Circle({
        map: gMap,
        center: { lat: AMRAPALI_COORDS[0], lng: AMRAPALI_COORDS[1] },
        radius: 120,
        strokeColor: '#10B981',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: '#10B981',
        fillOpacity: 0.18,
      });

      const gateMarker = new gMaps.Marker({
        map: gMap,
        position: { lat: AMRAPALI_COORDS[0], lng: AMRAPALI_COORDS[1] },
        title: 'Amrapali Main Gate 1 (120m Geo-Fence)',
      });
      const info = new gMaps.InfoWindow({
        content:
          '<div style="color:#0f172a;font-family:Inter,sans-serif;padding:4px"><strong>Amrapali Main Gate 1</strong><br/><span style="color:#059669;font-size:11px">120m Geo-Fence Active ✓</span></div>',
      });
      gateMarker.addListener('click', () => info.open({ anchor: gateMarker, map: gMap }));
    } else {
      const polyline = new gMaps.Polyline({
        map: gMap,
        path: HALDWANI_ROUTE_COORDS.map(([lat, lng]) => ({ lat, lng })),
        geodesic: true,
        strokeColor: '#10B981',
        strokeOpacity: 0.9,
        strokeWeight: 5,
      });

      void fetchOsrmRoute(AMRAPALI_COORDS, [29.2144, 79.5222]).then((route) => {
        if (cancelled || !route) return;
        polyline.setPath(route.coords.map(([lat, lng]) => ({ lat, lng })));
        setOsrmMeta({ distanceKm: route.distanceKm, durationMin: route.durationMin });
      });

      HALDWANI_WAYPOINTS.forEach((wp) => {
        const m = new gMaps.Marker({
          map: gMap,
          position: { lat: wp.coords[0], lng: wp.coords[1] },
          title: `${wp.name} (${wp.fare})`,
        });
        const info = new gMaps.InfoWindow({
          content: `<div style="color:#0f172a;font-family:Inter,sans-serif;padding:4px"><strong>${wp.name}</strong><br/><span style="color:#d97706;font-size:11px">${wp.tag} • ${wp.fare}</span></div>`,
        });
        m.addListener('click', () => info.open({ anchor: m, map: gMap }));
      });

      const initialCoord = interpolateRoutePoint(simProgress);
      const vehicleMarker = new gMaps.Marker({
        map: gMap,
        position: { lat: initialCoord[0], lng: initialCoord[1] },
        title: 'BuggyRide Active Pool',
      });
      gVehicleMarkerRef.current = vehicleMarker;
    }

    const observer = new MutationObserver(() => {
      const darkNow = document.documentElement.classList.contains('dark');
      gMap.setOptions({
        styles: darkNow && mapType === 'roadmap' ? GOOGLE_MAPS_DARK_STYLE : null,
      });
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      trafficLayer.setMap(null);
      gTrafficLayerRef.current = null;
      gMapRef.current = null;
      gVehicleMarkerRef.current = null;
      gUserGpsMarkerRef.current?.setMap(null);
      gUserGpsMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapEngine, mapViewMode]);

  // 1B. Lightweight updates for Google Maps traffic & mapType without recreating the map
  useEffect(() => {
    if (mapEngine !== 'google' || !gMapRef.current) return;
    if (gTrafficLayerRef.current) {
      gTrafficLayerRef.current.setMap(showTraffic ? gMapRef.current : null);
    }
    const gMapWithType = gMapRef.current as unknown as {
      setMapTypeId?: (id: 'roadmap' | 'hybrid') => void;
      setOptions: (opts: { styles?: Array<Record<string, unknown>> | null }) => void;
    };
    gMapWithType.setMapTypeId?.(mapType);
    const isDark = document.documentElement.classList.contains('dark');
    gMapWithType.setOptions({
      styles: isDark && mapType === 'roadmap' ? GOOGLE_MAPS_DARK_STYLE : null,
    });
  }, [mapEngine, showTraffic, mapType]);

  // 1C. Initialize Leaflet Fallback Map (Watermark-Free Carto + OSM)
  useEffect(() => {
    if (mapEngine !== 'leaflet' || !mapContainerRef.current) return;

    const lightTileUrl = sanitizeTileUrl(
      import.meta.env.VITE_MAP_TILE_LIGHT as string | undefined,
      SAFE_LIGHT_TILE
    );
    const darkTileUrl = sanitizeTileUrl(
      import.meta.env.VITE_MAP_TILE_DARK as string | undefined,
      SAFE_DARK_TILE
    );

    const getTileUrl = () =>
      document.documentElement.classList.contains('dark') ? darkTileUrl : lightTileUrl;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: initialMode === 'campus' ? AMRAPALI_COORDS : HALDWANI_CENTER,
        zoom: initialMode === 'campus' ? 16 : 13,
        zoomControl: false,
        attributionControl: true,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);
      map.attributionControl.setPrefix(false);

      let switchedToOsm = false;
      const tileLayer = L.tileLayer(getTileUrl(), {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; OpenStreetMap &copy; CARTO',
      }).addTo(map);

      tileLayer.on('tileerror', () => {
        if (!switchedToOsm) {
          switchedToOsm = true;
          setTileProviderLabel('OpenStreetMap');
          tileLayer.setUrl(OSM_FALLBACK_TILE);
        }
      });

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
      userGpsMarkerRef.current = null;
      animatedMarkerRef.current = null;
      routePolylineRef.current = null;
    };
  }, [initialMode, mapEngine]);

  // 2. Render Leaflet Layers & Markers based on mapViewMode
  useEffect(() => {
    if (mapEngine !== 'leaflet') return;
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer !== tileLayerRef.current) {
        map.removeLayer(layer);
      }
    });
    userGpsMarkerRef.current = null;
    animatedMarkerRef.current = null;
    routePolylineRef.current = null;

    if (mapViewMode === 'campus') {
      map.setView(AMRAPALI_COORDS, 16);

      L.circle(AMRAPALI_COORDS, {
        radius: 120,
        color: '#10B981',
        fillColor: '#10B981',
        fillOpacity: 0.18,
        weight: 2.5,
        dashArray: '8, 4',
        className: 'leaflet-radar-circle',
      }).addTo(map);

      const gateIcon = L.divIcon({
        className: 'custom-gate-pin',
        html: `
          <div style="position:relative; width:36px; height:36px; display:flex; align-items:center; justify-content:center;">
            <div style="position:absolute; inset:-8px; border-radius:50%; border:2px solid #10B981; animation:customPing 1.8s cubic-bezier(0, 0, 0.2, 1) infinite; opacity:0.6;"></div>
            <div style="position:absolute; inset:-16px; border-radius:50%; border:1.5px solid #10B981; animation:customPing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; opacity:0.3; animation-delay:0.5s;"></div>
            <div style="background:#0B101B; color:#10B981; border:2px solid #10B981; border-radius:50%; width:36px; height:36px; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 15px rgba(16,185,129,0.5); position:relative; z-index:2;">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const gateMarker = L.marker(AMRAPALI_COORDS, { icon: gateIcon }).addTo(map);
      gateMarker
        .bindPopup(
          `
          <div style="padding:10px; font-family:'Inter',sans-serif; max-width:220px;">
            <h4 style="font-weight:700; font-size:13px; margin:0 0 4px; color:#0F172A;">Amrapali Main Gate 1</h4>
            <p style="font-size:11px; margin:0 0 6px; color:#475569;">Outer Two-Wheeler Lot & Helmet Security Zone</p>
            <span style="display:inline-block; font-size:10px; font-weight:700; color:#065F46; background:#D1FAE5; padding:2px 8px; border-radius:9999px;">
              120m Geo-Fence Active ✓
            </span>
          </div>
        `
        )
        .openPopup();

      const studentCoords: [number, number] = [29.2222, 79.4398];
      const studentIcon = L.divIcon({
        className: 'custom-student-pin',
        html: `
          <div style="background:#10B981; color:#FFFFFF; border:2px solid #FFFFFF; border-radius:50%; width:28px; height:28px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 12px rgba(16,185,129,0.8); font-size:14px;">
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
      map.setView([29.2205, 79.4820], 13);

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

      HALDWANI_WAYPOINTS.forEach((wp, idx) => {
        const isStart = idx === 0;
        const isEnd = idx === HALDWANI_WAYPOINTS.length - 1;
        const iconHtml = isStart ? '🏫' : isEnd ? '🚉' : '📍';
        const bg = isStart ? '#10B981' : isEnd ? '#F59E0B' : '#0B101B';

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

      const carIcon = L.divIcon({
        className: 'animated-car-pin',
        html: `
          <div class="buggy-heading-arrow" style="background:#0B101B; border:2px solid #10B981; border-radius:50%; width:34px; height:34px; display:flex; align-items:center; justify-content:center; box-shadow:0 0 15px rgba(16,185,129,0.8); font-size:16px; transition:transform 0.3s ease;">
            🚗
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
      });

      const initialCoord = interpolateRoutePoint(simProgress);
      const animMarker = L.marker(initialCoord, { icon: carIcon }).addTo(map);
      animMarker.bindPopup('<b>BuggyRide Active Pool:</b> En-route along Kaladhungi Road');
      animatedMarkerRef.current = animMarker;

      return () => {
        cancelled = true;
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapViewMode, mapEngine]);

  // 3. Smooth Ride Simulation along Haldwani Coordinates (pure state transition + marker sync)
  useEffect(() => {
    if (!isSimulating || mapViewMode !== 'city') return;

    const animTimer = window.setInterval(() => {
      setSimProgress((prev) => {
        const next = Math.min(100, prev + 1.25);
        const [lat, lng] = interpolateRoutePoint(next);
        setVehiclePosition(lat, lng);
        if (next >= 100) {
          setIsSimulating(false);
        }
        return next;
      });
    }, 300);

    return () => window.clearInterval(animTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSimulating, mapViewMode, mapEngine]);

  // 4. Smooth requestAnimationFrame Interpolation for Live GPS Updates
  useEffect(() => {
    const animateMarkerTo = (targetLat: number, targetLng: number, heading = 0) => {
      if (mapEngine === 'google' && gVehicleMarkerRef.current) {
        gVehicleMarkerRef.current.setPosition({ lat: targetLat, lng: targetLng });
        return;
      }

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
  }, [activeRideId, livePosition, mapViewMode, mapEngine]);

  const handleCenterOnUserGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('GPS unavailable in this browser');
      return;
    }
    setGpsStatus('Locating…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const { latitude, longitude } = coords;
        setGpsStatus(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        if (mapEngine === 'google' && gMapRef.current) {
          gMapRef.current.setCenter({ lat: latitude, lng: longitude });
          gMapRef.current.setZoom(16);
          const maps = (window as GoogleMapsWindow).google?.maps;
          if (maps?.Marker) {
            if (gUserGpsMarkerRef.current) {
              gUserGpsMarkerRef.current.setPosition({ lat: latitude, lng: longitude });
            } else {
              gUserGpsMarkerRef.current = new maps.Marker({
                map: gMapRef.current,
                position: { lat: latitude, lng: longitude },
                title: 'Your Current GPS Location',
              });
            }
          }
        } else if (mapInstanceRef.current) {
          mapInstanceRef.current.setView([latitude, longitude], 16);
          if (userGpsMarkerRef.current) {
            userGpsMarkerRef.current.setLatLng([latitude, longitude]);
          } else {
            userGpsMarkerRef.current = L.circleMarker([latitude, longitude], {
              radius: 8,
              color: '#ffffff',
              weight: 2,
              fillColor: '#38bdf8',
              fillOpacity: 1,
            })
              .addTo(mapInstanceRef.current)
              .bindPopup('Your Current GPS Location');
          }
        }
      },
      () => {
        setGpsStatus('Location permission denied');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="relative w-full overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-[#FAF7F0] shadow-xl dark:border-slate-700/60 dark:bg-[#131B2E]">
      {/* Top Floating Viewport Control Bar */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-[1000] flex flex-wrap items-center justify-between gap-2">
        {/* Mode Switcher Pill */}
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/95 p-1 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#0B101B]/95">
          <button
            type="button"
            onClick={() => setMapViewMode('campus')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
              mapViewMode === 'campus'
                ? 'bg-emerald-500 text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Amrapali Campus Geo-Fence</span>
            <span className="sm:hidden">Campus</span>
          </button>

          <button
            type="button"
            onClick={() => setMapViewMode('city')}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
              mapViewMode === 'city'
                ? 'bg-emerald-500 text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Navigation className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Haldwani City Routes</span>
            <span className="sm:hidden">Haldwani</span>
          </button>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Locate Me GPS Button */}
          <button
            type="button"
            onClick={handleCenterOnUserGps}
            title="Center map on my live GPS"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-lg backdrop-blur-xl transition hover:border-emerald-500 dark:border-white/15 dark:bg-[#0B101B]/95 dark:text-slate-200"
          >
            <LocateFixed className="h-3.5 w-3.5 text-sky-500" />
            <span className="hidden md:inline">{gpsStatus || 'My GPS'}</span>
          </button>

          {/* Google Maps Traffic & MapType Controls */}
          {mapEngine === 'google' && (
            <div className="inline-flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-white/95 p-1 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#0B101B]/95">
              <button
                type="button"
                onClick={() => setShowTraffic((prev) => !prev)}
                className={`cursor-pointer rounded-xl px-2.5 py-1 text-[11px] font-bold transition ${
                  showTraffic
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Traffic
              </button>
              <button
                type="button"
                onClick={() => setMapType((prev) => (prev === 'roadmap' ? 'hybrid' : 'roadmap'))}
                className="inline-flex cursor-pointer items-center gap-1 rounded-xl px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300"
              >
                <Layers className="h-3 w-3" />
                {mapType === 'roadmap' ? 'Satellite' : 'Map'}
              </button>
            </div>
          )}

          {/* Live Simulation Trigger (City Mode) */}
          {mapViewMode === 'city' && showSimControls && (
            <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-[#0B101B]/95">
              <button
                type="button"
                onClick={() => setIsSimulating((prev) => !prev)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-extrabold transition-colors ${
                  isSimulating
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400'
                }`}
              >
                {isSimulating ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{isSimulating ? 'Pause Ride' : 'Simulate Ride'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsSimulating(false);
                  setSimProgress(0);
                  setVehiclePosition(HALDWANI_ROUTE_COORDS[0][0], HALDWANI_ROUTE_COORDS[0][1]);
                }}
                className="cursor-pointer rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-slate-200"
                title="Reset to Amrapali Gate"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                {Math.round(simProgress)}%
              </span>
            </div>
          )}

          {/* Geo-Fence Badge (Campus Mode) */}
          {mapViewMode === 'campus' && (
            <div className="flex items-center gap-1.5 rounded-2xl border border-emerald-500/30 bg-[#0B101B]/95 px-3.5 py-1.5 font-mono text-[11px] font-bold text-emerald-300 shadow-lg backdrop-blur-xl">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>120m Gate 1 Perimeter Active</span>
            </div>
          )}
        </div>
      </div>

      {/* Map Viewport (Google Maps or Watermark-Free Leaflet) */}
      {mapEngine === 'google' ? (
        <div
          ref={gmapsContainerRef}
          style={{ height, minHeight: '360px' }}
          className="z-10 w-full"
        />
      ) : (
        <div
          ref={mapContainerRef}
          style={{ height, minHeight: '360px' }}
          className="z-10 w-full bg-slate-100 dark:bg-[#131B2E]"
        />
      )}

      {/* Bottom Route Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-white/95 px-4 py-3 text-xs text-slate-600 dark:border-slate-700/60 dark:bg-[#0B101B] dark:text-slate-300">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-500" />
          <span>
            <strong className="text-slate-900 dark:text-white">Primary Corridor:</strong>{' '}
            Amrapali University (Kaladhungi Rd) → Haldwani Station{' '}
            <span className="font-mono text-emerald-600 dark:text-emerald-400">
              {osrmMeta
                ? `(${osrmMeta.distanceKm} km · ~${osrmMeta.durationMin} min via OSRM)`
                : '(9.4 km)'}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          <span>{tileProviderLabel}</span>
          <span>•</span>
          <span className="text-emerald-600 dark:text-emerald-400">OSRM Road Routing</span>
        </div>
      </div>
    </div>
  );
};