import React, { useEffect, useRef, useState } from 'react';
import {
  AmbientLight,
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';

export interface BuggyHotspot {
  id: string;
  index: string;
  label: string;
  metric: string;
  localPos: [number, number, number];
  cameraOffset: [number, number, number];
}

const BUGGY_HOTSPOTS: BuggyHotspot[] = [
  {
    id: 'battery',
    index: '01',
    label: 'LFP Battery Pack',
    metric: '48V · 92% SoC',
    localPos: [-0.35, 0.34, 0.36],
    cameraOffset: [2.6, 1.75, 3.3],
  },
  {
    id: 'cabin',
    index: '02',
    label: '6-Seat E-Cabin',
    metric: '2 Seats Open',
    localPos: [0.0, 0.85, 0.0],
    cameraOffset: [3.1, 2.35, 3.6],
  },
  {
    id: 'gps',
    index: '03',
    label: 'Live GPS Beacon',
    metric: '1.2s Ping · Gate 1',
    localPos: [-0.08, 1.08, -0.1],
    cameraOffset: [2.9, 2.55, 3.2],
  },
  {
    id: 'gate',
    index: '04',
    label: 'Optical QR Sync',
    metric: '120m Geo-Fence',
    localPos: [0.76, 0.44, 0.0],
    cameraOffset: [3.5, 1.85, 3.0],
  },
];

interface ThreeDBuggyStageProps {
  variant?: 'hero' | 'compact';
  showHotspots?: boolean;
  className?: string;
}

export const ThreeDBuggyStage: React.FC<ThreeDBuggyStageProps> = ({
  variant = 'compact',
  showHotspots = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hotspotRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const activeHotspotRef = useRef<string | null>(null);

  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    showHotspots ? 'cabin' : null
  );
  const [stageReady, setStageReady] = useState(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    try {
      const canvas = document.createElement('canvas');
      return !(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {
      return true;
    }
  });

  useEffect(() => {
    activeHotspotRef.current = activeHotspotId;
  }, [activeHotspotId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || webglFailed) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768);

    let renderer: WebGLRenderer | null = null;
    try {
      renderer = new WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch (error) {
      console.warn('Unable to initialize the 3D buggy preview; showing its fallback.', error);
      const fallbackFrame = window.requestAnimationFrame(() =>
        setWebglFailed(true)
      );
      return () => window.cancelAnimationFrame(fallbackFrame);
    }

    const getSize = () => ({
      w: Math.max(240, container.clientWidth || 380),
      h: Math.max(180, container.clientHeight || (variant === 'hero' ? 320 : 224)),
    });

    const { w: initW, h: initH } = getSize();
    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(variant === 'hero' ? 38 : 42, initW / initH, 0.1, 100);
    const defaultCamPos = variant === 'hero' ? [3.2, 2.05, 3.85] : [3.4, 2.2, 4.2];
    camera.position.set(defaultCamPos[0], defaultCamPos[1], defaultCamPos[2]);
    camera.lookAt(0, 0.42, 0);

    // Studio 3-Point Lighting (Ambient + Emerald Key + Warm Amber Rim + Cool Fill)
    scene.add(new AmbientLight(0xffffff, 0.8));
    const emeraldLight = new PointLight(0x10b981, 22, 20);
    emeraldLight.position.set(2.6, 3.2, 2.2);
    scene.add(emeraldLight);

    const amberLight = new PointLight(0xf59e0b, 16, 18);
    amberLight.position.set(-3.2, 2.2, -2.2);
    scene.add(amberLight);

    const fillLight = new PointLight(0x38bdf8, 8, 16);
    fillLight.position.set(0, 1.5, -3.5);
    scene.add(fillLight);

    // Track & Studio Rings
    const ringRadius = variant === 'hero' ? 1.55 : 1.75;
    const ringGeo = new TorusGeometry(ringRadius, 0.032, 16, 96);
    const ringMat = new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.7,
      roughness: 0.25,
    });
    const trackRing = new Mesh(ringGeo, ringMat);
    trackRing.rotation.x = Math.PI / 2;
    scene.add(trackRing);

    const innerRingGeo = new TorusGeometry(ringRadius * 0.68, 0.014, 12, 72);
    const innerRingMat = new MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.45,
    });
    const innerRing = new Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = Math.PI / 2;
    scene.add(innerRing);

    // Procedural Electric Campus Buggy Group
    const buggy = new Group();
    const disposables: Array<{ dispose: () => void }> = [
      ringGeo,
      ringMat,
      innerRingGeo,
      innerRingMat,
    ];

    const chassisGeo = new BoxGeometry(1.56, 0.38, 0.88);
    const chassisMat = new MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.24,
      metalness: 0.52,
    });
    const chassis = new Mesh(chassisGeo, chassisMat);
    chassis.position.y = 0.35;
    buggy.add(chassis);
    disposables.push(chassisGeo, chassisMat);

    // Matte Obsidian Lower Skirt + Glowing Undercarriage Strip
    const skirtGeo = new BoxGeometry(1.48, 0.1, 0.82);
    const skirtMat = new MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.55,
      metalness: 0.35,
    });
    const skirt = new Mesh(skirtGeo, skirtMat);
    skirt.position.y = 0.16;
    buggy.add(skirt);
    disposables.push(skirtGeo, skirtMat);

    const underglowGeo = new BoxGeometry(1.32, 0.03, 0.74);
    const underglowMat = new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.4,
    });
    const underglow = new Mesh(underglowGeo, underglowMat);
    underglow.position.y = 0.11;
    buggy.add(underglow);
    disposables.push(underglowGeo, underglowMat);

    // Roof Canopy & Tinted Windshield
    const canopyGeo = new BoxGeometry(1.12, 0.08, 0.82);
    const canopyMat = new MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      metalness: 0.2,
    });
    const canopy = new Mesh(canopyGeo, canopyMat);
    canopy.position.set(-0.06, 1.0, 0);
    buggy.add(canopy);
    disposables.push(canopyGeo, canopyMat);

    const cabinGlassGeo = new BoxGeometry(0.96, 0.42, 0.74);
    const cabinGlassMat = new MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.65,
      transparent: true,
      opacity: 0.62,
    });
    const cabinGlass = new Mesh(cabinGlassGeo, cabinGlassMat);
    cabinGlass.position.set(-0.05, 0.75, 0);
    buggy.add(cabinGlass);
    disposables.push(cabinGlassGeo, cabinGlassMat);

    // Roof Beacon
    const beaconGeo = new CylinderGeometry(0.06, 0.08, 0.06, 16);
    const beaconMat = new MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.6,
    });
    const beacon = new Mesh(beaconGeo, beaconMat);
    beacon.position.set(-0.08, 1.07, 0);
    buggy.add(beacon);
    disposables.push(beaconGeo, beaconMat);

    // Wheels + Static Inner Brake Calipers (MotionSites Car Configurator pattern)
    const wheelGeo = new CylinderGeometry(0.19, 0.19, 0.12, 24);
    const wheelMat = new MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.55,
      metalness: 0.3,
    });
    const rimGeo = new CylinderGeometry(0.11, 0.11, 0.13, 12);
    const rimMat = new MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.8,
    });
    const caliperGeo = new BoxGeometry(0.09, 0.11, 0.05);
    const caliperMat = new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.6,
      roughness: 0.3,
    });
    disposables.push(wheelGeo, wheelMat, rimGeo, rimMat, caliperGeo, caliperMat);

    const wheels: Mesh[] = [];
    [
      [-0.5, 0.19, 0.46],
      [0.5, 0.19, 0.46],
      [-0.5, 0.19, -0.46],
      [0.5, 0.19, -0.46],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new Mesh(wheelGeo, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      const rim = new Mesh(rimGeo, rimMat);
      wheel.add(rim);
      buggy.add(wheel);
      wheels.push(wheel);

      // Static brake caliper stays upright relative to chassis
      const caliper = new Mesh(caliperGeo, caliperMat);
      caliper.position.set(wx - 0.04, wy + 0.02, wz * 0.88);
      buggy.add(caliper);
    });

    // Warm Amber Headlights
    const headlightGeo = new SphereGeometry(0.075, 12, 12);
    const headlightMat = new MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.7,
    });
    disposables.push(headlightGeo, headlightMat);
    [-0.26, 0.26].forEach((hz) => {
      const hl = new Mesh(headlightGeo, headlightMat);
      hl.position.set(0.79, 0.36, hz);
      buggy.add(hl);
    });

    scene.add(buggy);

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      if (isTouchDevice) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
    };
    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let frameId = 0;
    let angle = variant === 'hero' ? 0.55 : 0;
    let isDisposed = false;
    let hasSignaledReady = false;
    const tempVec = new Vector3();

    const updateHotspotPositions = (width: number, height: number) => {
      if (!showHotspots) return;
      BUGGY_HOTSPOTS.forEach((spot) => {
        const btn = hotspotRefs.current[spot.id];
        if (!btn) return;
        tempVec.set(spot.localPos[0], spot.localPos[1], spot.localPos[2]);
        buggy.localToWorld(tempVec);
        tempVec.project(camera);
        const x = (tempVec.x * 0.5 + 0.5) * width;
        const y = (-tempVec.y * 0.5 + 0.5) * height;
        const clampedX = Math.max(24, Math.min(width - 24, x));
        const clampedY = Math.max(24, Math.min(height - 24, y));
        btn.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        btn.style.opacity = tempVec.z < 1 ? '1' : '0';
      });
    };

    const animate = () => {
      if (isDisposed || !renderer) return;
      const { w, h } = getSize();

      if (!prefersReduced) {
        angle += variant === 'hero' ? 0.0085 : 0.012;
        if (variant === 'hero') {
          // Gentle showroom turntable + subtle hover float
          buggy.position.set(0, Math.sin(angle * 2) * 0.04, 0);
          buggy.rotation.y = angle;
        } else {
          buggy.position.x = Math.cos(angle) * ringRadius;
          buggy.position.z = Math.sin(angle) * ringRadius;
          buggy.rotation.y = -angle + Math.PI / 2;
        }

        wheels.forEach((wMesh) => {
          wMesh.rotation.y += 0.08;
        });

        const selectedSpot = BUGGY_HOTSPOTS.find((s) => s.id === activeHotspotRef.current);
        const targetCam = selectedSpot ? selectedSpot.cameraOffset : defaultCamPos;
        camera.position.x += (targetCam[0] + pointerX - camera.position.x) * 0.06;
        camera.position.y += (targetCam[1] - pointerY - camera.position.y) * 0.06;
        camera.position.z += (targetCam[2] - camera.position.z) * 0.06;
        camera.lookAt(0, 0.42, 0);
      } else {
        if (variant === 'hero') {
          buggy.position.set(0, 0, 0);
          buggy.rotation.y = 0.65;
        } else {
          buggy.position.set(ringRadius, 0, 0);
          buggy.rotation.y = Math.PI / 2;
        }
        camera.lookAt(0, 0.42, 0);
      }

      renderer.render(scene, camera);
      updateHotspotPositions(w, h);

      if (!hasSignaledReady) {
        hasSignaledReady = true;
        window.requestAnimationFrame(() => {
          if (!isDisposed) setStageReady(true);
        });
      }

      if (!prefersReduced) {
        frameId = window.requestAnimationFrame(animate);
      }
    };
    animate();

    const handleResize = () => {
      if (isDisposed || !renderer) return;
      const { w, h } = getSize();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReduced) {
        renderer.render(scene, camera);
        updateHotspotPositions(w, h);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);

      disposables.forEach((item) => item.dispose());

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [webglFailed, variant, showHotspots]);

  const activeSpot = BUGGY_HOTSPOTS.find((s) => s.id === activeHotspotId) ?? null;

  if (webglFailed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl border border-emerald-500/30 bg-[#090D16] font-mono text-xs text-emerald-400 ${
          variant === 'hero' ? 'h-72 sm:h-80' : 'h-56'
        } ${className}`}
      >
        3D Campus Buggy Preview
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden transition-opacity duration-500 ${
        stageReady ? 'opacity-100' : 'opacity-0'
      } ${
        variant === 'hero'
          ? 'bg-transparent'
          : 'rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#090D16] via-[#0F172A] to-[#090D16] shadow-inner'
      } ${className}`}
    >
      <div
        ref={containerRef}
        className={`w-full cursor-grab active:cursor-grabbing ${
          variant === 'hero' ? 'mask-stage-radial h-[290px] sm:h-[340px]' : 'h-56'
        }`}
      />

      {variant === 'compact' && (
        <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
          THREE.JS LIVE 3D STAGE
        </span>
      )}

      {showHotspots && (
        <>
          <div className="pointer-events-none absolute inset-0 z-20">
            {BUGGY_HOTSPOTS.map((spot) => {
              const isSelected = activeHotspotId === spot.id;
              return (
                <button
                  key={spot.id}
                  ref={(el) => {
                    hotspotRefs.current[spot.id] = el;
                  }}
                  type="button"
                  onClick={() =>
                    setActiveHotspotId((prev) => (prev === spot.id ? null : spot.id))
                  }
                  aria-label={`${spot.label}: ${spot.metric}`}
                  className={`pointer-events-auto absolute left-0 top-0 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-all duration-200 ${
                    isSelected
                      ? 'scale-110 border-white bg-emerald-500 text-slate-950 shadow-[0_0_16px_rgba(16,185,129,0.9)]'
                      : 'border-emerald-300/70 bg-[#090D16]/85 text-emerald-300 hover:scale-110 hover:bg-emerald-500/30'
                  }`}
                >
                  <span className="tabular-telemetry text-[9px] font-bold">{spot.index}</span>
                </button>
              );
            })}
          </div>

          {activeSpot && (
            <div className="pointer-events-none absolute bottom-2 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-emerald-400/30 bg-[#090D16]/90 px-3.5 py-1.5 backdrop-blur-md shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
              <span className="tabular-telemetry text-[10px] font-bold text-emerald-400">
                {activeSpot.index}
              </span>
              <span className="text-[11px] font-semibold text-white whitespace-nowrap">
                {activeSpot.label}
              </span>
              <span className="tabular-telemetry rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300 whitespace-nowrap">
                {activeSpot.metric}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};
