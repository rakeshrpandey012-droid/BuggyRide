import React, { useEffect, useRef, useState } from 'react';
import {
  AmbientLight,
  BoxGeometry,
  CylinderGeometry,
  DirectionalLight,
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
    localPos: [-0.25, 0.28, 0.44],
    cameraOffset: [2.7, 1.75, 3.4],
  },
  {
    id: 'cabin',
    index: '02',
    label: '6-Seat E-Shuttle Cabin',
    metric: '2 Seats Open',
    localPos: [-0.1, 0.72, 0.0],
    cameraOffset: [3.2, 2.25, 3.7],
  },
  {
    id: 'gps',
    index: '03',
    label: 'Live GPS Roof Beacon',
    metric: '1.2s Ping · Gate 1',
    localPos: [-0.18, 1.15, 0.0],
    cameraOffset: [2.9, 2.55, 3.3],
  },
  {
    id: 'gate',
    index: '04',
    label: 'LED Matrix & QR Sync',
    metric: '120m Geo-Fence',
    localPos: [0.92, 0.44, 0.0],
    cameraOffset: [3.6, 1.85, 3.1],
  },
];

interface ThreeDBuggyStageProps {
  variant?: 'hero' | 'compact';
  showHotspots?: boolean;
  className?: string;
}

/**
 * Builds a detailed, realistic 6-seater electric campus shuttle
 * with aerodynamic cowl, wheel arches, multi-row seats, steering cockpit,
 * tinted windshield, tubular pillars, solar roof canopy, alloy wheels, and LEDs.
 */
function buildRealisticEShuttle(disposables: Array<{ dispose: () => void }>) {
  const buggy = new Group();
  const wheels: Mesh[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Materials
  const bodyPaintMat = track(
    new MeshStandardMaterial({
      color: 0x059669,
      roughness: 0.22,
      metalness: 0.62,
    })
  );
  const accentStripeMat = track(
    new MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.3,
      metalness: 0.4,
    })
  );
  const obsidianMat = track(
    new MeshStandardMaterial({
      color: 0x0b1120,
      roughness: 0.55,
      metalness: 0.35,
    })
  );
  const chromeMat = track(
    new MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.2,
      metalness: 0.88,
    })
  );
  const seatLeatherMat = track(
    new MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.65,
      metalness: 0.12,
    })
  );
  const canopyWhiteMat = track(
    new MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.25,
    })
  );
  const solarCellMat = track(
    new MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.15,
      metalness: 0.85,
    })
  );
  const glassMat = track(
    new MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.08,
      metalness: 0.8,
      transparent: true,
      opacity: 0.34,
    })
  );
  const tireMat = track(
    new MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.82,
      metalness: 0.1,
    })
  );
  const caliperMat = track(
    new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );
  const headlightMat = track(
    new MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.0,
    })
  );
  const taillightMat = track(
    new MeshStandardMaterial({
      color: 0xfca5a5,
      emissive: 0xef4444,
      emissiveIntensity: 1.8,
    })
  );
  const beaconMat = track(
    new MeshStandardMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 1.9,
    })
  );
  const underglowMat = track(
    new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 1.35,
    })
  );

  // 1. Lower Chassis Floor & Underglow
  const floorDeck = new Mesh(track(new BoxGeometry(1.86, 0.09, 0.94)), obsidianMat);
  floorDeck.position.set(0, 0.22, 0);
  buggy.add(floorDeck);

  const underglow = new Mesh(track(new BoxGeometry(1.45, 0.025, 0.82)), underglowMat);
  underglow.position.set(0, 0.165, 0);
  buggy.add(underglow);

  // Side running boards (footsteps)
  [-0.51, 0.51].forEach((zPos) => {
    const step = new Mesh(track(new BoxGeometry(1.12, 0.035, 0.12)), chromeMat);
    step.position.set(-0.08, 0.21, zPos);
    buggy.add(step);
  });

  // 2. Sculpted Front Nose Cowl & Sloped Hood
  const frontLower = new Mesh(track(new BoxGeometry(0.56, 0.28, 0.92)), bodyPaintMat);
  frontLower.position.set(0.68, 0.36, 0);
  buggy.add(frontLower);

  const slopedHood = new Mesh(track(new BoxGeometry(0.54, 0.14, 0.88)), bodyPaintMat);
  slopedHood.position.set(0.66, 0.49, 0);
  slopedHood.rotation.z = -0.22;
  buggy.add(slopedHood);

  // Front Black Grille + Emerald Badge + Chrome Bumper
  const frontGrille = new Mesh(track(new BoxGeometry(0.05, 0.18, 0.56)), obsidianMat);
  frontGrille.position.set(0.955, 0.35, 0);
  buggy.add(frontGrille);

  const frontBumper = new Mesh(track(new BoxGeometry(0.09, 0.09, 0.98)), obsidianMat);
  frontBumper.position.set(0.96, 0.22, 0);
  buggy.add(frontBumper);

  const amberTrim = new Mesh(track(new BoxGeometry(1.78, 0.03, 0.95)), accentStripeMat);
  amberTrim.position.set(0.02, 0.33, 0);
  buggy.add(amberTrim);

  // 3. Rear Body Section & Bumper
  const rearBody = new Mesh(track(new BoxGeometry(0.36, 0.32, 0.92)), bodyPaintMat);
  rearBody.position.set(-0.78, 0.38, 0);
  buggy.add(rearBody);

  const rearBumper = new Mesh(track(new BoxGeometry(0.09, 0.09, 0.98)), obsidianMat);
  rearBumper.position.set(-0.96, 0.22, 0);
  buggy.add(rearBumper);

  // 4. Sculpted Wheel Arches / Fenders
  const fenderGeo = track(new CylinderGeometry(0.24, 0.24, 0.16, 20, 1, false, 0, Math.PI));
  [
    [0.58, 0.22, 0.44],
    [0.58, 0.22, -0.44],
    [-0.58, 0.22, 0.44],
    [-0.58, 0.22, -0.44],
  ].forEach(([fx, fy, fz]) => {
    const fender = new Mesh(fenderGeo, obsidianMat);
    fender.rotation.x = Math.PI / 2;
    fender.rotation.y = Math.PI / 2;
    fender.position.set(fx, fy, fz);
    buggy.add(fender);
  });

  // 5. Interior: Dashboard, Steering Column & 3 Rows of Cushioned Seats
  const dashboard = new Mesh(track(new BoxGeometry(0.18, 0.22, 0.84)), obsidianMat);
  dashboard.position.set(0.42, 0.48, 0);
  buggy.add(dashboard);

  const steeringColumn = new Mesh(track(new CylinderGeometry(0.02, 0.025, 0.24, 10)), obsidianMat);
  steeringColumn.position.set(0.34, 0.56, 0.22);
  steeringColumn.rotation.z = 0.55;
  buggy.add(steeringColumn);

  const steeringWheel = new Mesh(track(new TorusGeometry(0.085, 0.015, 10, 24)), obsidianMat);
  steeringWheel.position.set(0.26, 0.64, 0.22);
  steeringWheel.rotation.y = Math.PI / 2;
  steeringWheel.rotation.x = -0.55;
  buggy.add(steeringWheel);

  // 3 Rows of Contoured Seats (Driver + 2 Passenger Rows)
  const cushionGeo = track(new BoxGeometry(0.26, 0.08, 0.78));
  const backrestGeo = track(new BoxGeometry(0.07, 0.26, 0.76));
  const headrestGeo = track(new BoxGeometry(0.05, 0.09, 0.22));
  const railGeo = track(new CylinderGeometry(0.014, 0.014, 0.34, 10));

  [0.14, -0.26, -0.64].forEach((rowX) => {
    const cushion = new Mesh(cushionGeo, seatLeatherMat);
    cushion.position.set(rowX, 0.34, 0);
    buggy.add(cushion);

    const backrest = new Mesh(backrestGeo, seatLeatherMat);
    backrest.position.set(rowX - 0.11, 0.49, 0);
    backrest.rotation.z = 0.14;
    buggy.add(backrest);

    [-0.22, 0.22].forEach((hz) => {
      const headrest = new Mesh(headrestGeo, accentStripeMat);
      headrest.position.set(rowX - 0.13, 0.65, hz);
      buggy.add(headrest);
    });

    // Side safety hip-restraint handles
    [-0.43, 0.43].forEach((rz) => {
      const rail = new Mesh(railGeo, chromeMat);
      rail.rotation.z = Math.PI / 2;
      rail.position.set(rowX, 0.45, rz);
      buggy.add(rail);
    });
  });

  // 6. Panoramic Angled Windshield + Side Mirrors
  const windshield = new Mesh(track(new BoxGeometry(0.025, 0.46, 0.82)), glassMat);
  windshield.position.set(0.42, 0.79, 0);
  windshield.rotation.z = 0.24;
  buggy.add(windshield);

  const windshieldFrameTop = new Mesh(track(new BoxGeometry(0.04, 0.035, 0.86)), obsidianMat);
  windshieldFrameTop.position.set(0.36, 1.01, 0);
  buggy.add(windshieldFrameTop);

  [-0.49, 0.49].forEach((mz) => {
    const mirror = new Mesh(track(new BoxGeometry(0.05, 0.08, 0.07)), obsidianMat);
    mirror.position.set(0.45, 0.68, mz);
    buggy.add(mirror);
  });

  // 7. Six Roof Support Pillars & Extended Aerodynamic Roof Canopy
  const pillarGeo = track(new CylinderGeometry(0.018, 0.02, 0.56, 10));
  [
    [0.36, 0.76, 0.41],
    [0.36, 0.76, -0.41],
    [-0.22, 0.76, 0.41],
    [-0.22, 0.76, -0.41],
    [-0.78, 0.76, 0.41],
    [-0.78, 0.76, -0.41],
  ].forEach(([px, py, pz]) => {
    const pillar = new Mesh(pillarGeo, obsidianMat);
    if (px > 0) pillar.rotation.z = 0.16;
    pillar.position.set(px, py, pz);
    buggy.add(pillar);
  });

  // Extended Roof Canopy with Solar Panel & GPS Beacon
  const canopy = new Mesh(track(new BoxGeometry(1.38, 0.06, 0.92)), canopyWhiteMat);
  canopy.position.set(-0.21, 1.04, 0);
  buggy.add(canopy);

  const canopyTrim = new Mesh(track(new BoxGeometry(1.4, 0.025, 0.94)), bodyPaintMat);
  canopyTrim.position.set(-0.21, 1.015, 0);
  buggy.add(canopyTrim);

  const solarPanel = new Mesh(track(new BoxGeometry(0.95, 0.015, 0.68)), solarCellMat);
  solarPanel.position.set(-0.24, 1.075, 0);
  buggy.add(solarPanel);

  // GPS Telemetry Beacon on Roof
  const beaconBase = new Mesh(track(new CylinderGeometry(0.075, 0.095, 0.04, 18)), obsidianMat);
  beaconBase.position.set(-0.18, 1.09, 0);
  buggy.add(beaconBase);

  const beaconDome = new Mesh(track(new SphereGeometry(0.062, 16, 12)), beaconMat);
  beaconDome.position.set(-0.18, 1.12, 0);
  buggy.add(beaconDome);

  // 8. LED Headlights & Taillights
  const hlGeo = track(new SphereGeometry(0.062, 14, 14));
  const tlGeo = track(new BoxGeometry(0.03, 0.065, 0.14));
  [-0.31, 0.31].forEach((zSide) => {
    const hl = new Mesh(hlGeo, headlightMat);
    hl.position.set(0.95, 0.38, zSide);
    buggy.add(hl);

    const tl = new Mesh(tlGeo, taillightMat);
    tl.position.set(-0.96, 0.4, zSide);
    buggy.add(tl);
  });

  // 9. Realistic Tires, 5-Spoke Alloy Rims & Brake Calipers
  const tireGeo = track(new CylinderGeometry(0.21, 0.21, 0.13, 28));
  const rimGeo = track(new CylinderGeometry(0.13, 0.13, 0.138, 18));
  const hubGeo = track(new CylinderGeometry(0.045, 0.045, 0.145, 12));
  const spokeGeo = track(new BoxGeometry(0.22, 0.142, 0.024));
  const caliperGeo = track(new BoxGeometry(0.09, 0.11, 0.05));

  [
    [-0.58, 0.21, 0.46],
    [0.58, 0.21, 0.46],
    [-0.58, 0.21, -0.46],
    [0.58, 0.21, -0.46],
  ].forEach(([wx, wy, wz]) => {
    const wheel = new Mesh(tireGeo, tireMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, wy, wz);

    const rim = new Mesh(rimGeo, chromeMat);
    wheel.add(rim);

    const hub = new Mesh(hubGeo, obsidianMat);
    wheel.add(hub);

    // Cross spokes so wheel rotation is visibly crisp
    for (let s = 0; s < 3; s++) {
      const spoke = new Mesh(spokeGeo, obsidianMat);
      spoke.rotation.y = (s * Math.PI) / 3;
      wheel.add(spoke);
    }

    buggy.add(wheel);
    wheels.push(wheel);

    // Static emerald brake caliper inside wheel
    const caliper = new Mesh(caliperGeo, caliperMat);
    caliper.position.set(wx - 0.05, wy + 0.03, wz * 0.86);
    buggy.add(caliper);
  });

  return { buggy, wheels };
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
      h: Math.max(180, container.clientHeight || (variant === 'hero' ? 340 : 256)),
    });

    const { w: initW, h: initH } = getSize();
    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(variant === 'hero' ? 37 : 40, initW / initH, 0.1, 100);
    const defaultCamPos = variant === 'hero' ? [3.25, 2.0, 3.85] : [3.55, 2.25, 4.35];
    camera.position.set(defaultCamPos[0], defaultCamPos[1], defaultCamPos[2]);
    camera.lookAt(0, 0.45, 0);

    // Studio 3-Point Lighting + Key Directional Light for crisp metallic reflections
    scene.add(new AmbientLight(0xffffff, 0.95));

    const keyDir = new DirectionalLight(0xffffff, 1.35);
    keyDir.position.set(4, 6, 4);
    scene.add(keyDir);

    const emeraldLight = new PointLight(0x10b981, 20, 20);
    emeraldLight.position.set(2.6, 3.2, 2.2);
    scene.add(emeraldLight);

    const amberLight = new PointLight(0xf59e0b, 15, 18);
    amberLight.position.set(-3.2, 2.2, -2.2);
    scene.add(amberLight);

    const fillLight = new PointLight(0x38bdf8, 10, 16);
    fillLight.position.set(0, 1.5, -3.5);
    scene.add(fillLight);

    // Track & Studio Rings
    const ringRadius = variant === 'hero' ? 1.62 : 1.85;
    const ringGeo = new TorusGeometry(ringRadius, 0.03, 16, 96);
    const ringMat = new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.72,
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

    const disposables: Array<{ dispose: () => void }> = [
      ringGeo,
      ringMat,
      innerRingGeo,
      innerRingMat,
    ];

    // Build realistic multi-part 6-seat electric campus shuttle
    const { buggy, wheels } = buildRealisticEShuttle(disposables);
    scene.add(buggy);

    // Drag-to-orbit + Hover parallax
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let manualYawOffset = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
    };
    const handlePointerUp = () => {
      isDragging = false;
    };
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        dragStartX = e.clientX;
        manualYawOffset += dx * 0.012;
        return;
      }
      if (isTouchDevice) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
    };
    const handlePointerLeave = () => {
      isDragging = false;
      pointerX = 0;
      pointerY = 0;
    };

    container.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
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
        if (!isDragging) {
          angle += variant === 'hero' ? 0.0075 : 0.011;
        }
        if (variant === 'hero') {
          buggy.position.set(0, Math.sin(angle * 2) * 0.032, 0);
          buggy.rotation.y = angle + manualYawOffset;
        } else {
          const orbitAngle = angle + manualYawOffset;
          buggy.position.x = Math.cos(orbitAngle) * ringRadius;
          buggy.position.z = Math.sin(orbitAngle) * ringRadius;
          buggy.position.y = Math.sin(orbitAngle * 6) * 0.012;
          buggy.rotation.y = -orbitAngle - Math.PI / 2;
        }

        wheels.forEach((wMesh) => {
          wMesh.rotation.y -= 0.09;
        });

        const selectedSpot = BUGGY_HOTSPOTS.find((s) => s.id === activeHotspotRef.current);
        const targetCam = selectedSpot ? selectedSpot.cameraOffset : defaultCamPos;
        camera.position.x += (targetCam[0] + pointerX - camera.position.x) * 0.06;
        camera.position.y += (targetCam[1] - pointerY - camera.position.y) * 0.06;
        camera.position.z += (targetCam[2] - camera.position.z) * 0.06;
        camera.lookAt(0, 0.45, 0);
      } else {
        if (variant === 'hero') {
          buggy.position.set(0, 0, 0);
          buggy.rotation.y = 0.65;
        } else {
          buggy.position.set(ringRadius, 0, 0);
          buggy.rotation.y = -Math.PI / 2;
        }
        camera.lookAt(0, 0.45, 0);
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
      window.removeEventListener('pointerup', handlePointerUp);
      container.removeEventListener('pointerdown', handlePointerDown);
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
          variant === 'hero' ? 'h-72 sm:h-80' : 'h-64'
        } ${className}`}
      >
        3D Campus E-Shuttle Preview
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
        title="Drag to rotate 3D e-shuttle"
        className={`w-full cursor-grab active:cursor-grabbing ${
          variant === 'hero' ? 'mask-stage-radial h-[300px] sm:h-[350px]' : 'h-64'
        }`}
      />

      {variant === 'compact' && (
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
            THREE.JS LIVE 3D STAGE
          </span>
          <span className="rounded-full border border-white/10 bg-black/40 px-2.5 py-1 font-mono text-[9.5px] font-semibold text-slate-300 backdrop-blur-sm">
            Drag to rotate 360°
          </span>
        </div>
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