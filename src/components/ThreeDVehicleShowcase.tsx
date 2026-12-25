import React, { useEffect, useRef, useState } from 'react';
import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Scene,
  SphereGeometry,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import type { VehicleIllustrationKind } from './AnimatedVehicleIllustration';

interface ThreeDVehicleShowcaseProps {
  type: VehicleIllustrationKind;
  className?: string;
}

type Disposable = { dispose: () => void };

function addWheel(
  parent: Group,
  x: number,
  y: number,
  z: number,
  radius: number,
  width: number,
  track: <T extends Disposable>(item: T) => T,
  wheels: Group[],
  tireMat: MeshStandardMaterial,
  rimMat: MeshStandardMaterial,
  hubMat: MeshStandardMaterial
) {
  const wheelGroup = new Group();
  wheelGroup.position.set(x, y, z);

  const tire = new Mesh(
    track(new CylinderGeometry(radius, radius, width, 28)),
    tireMat
  );
  tire.rotation.x = Math.PI / 2;
  tire.castShadow = true;
  wheelGroup.add(tire);

  const rim = new Mesh(
    track(new CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.014, 18)),
    rimMat
  );
  rim.rotation.x = Math.PI / 2;
  wheelGroup.add(rim);

  const hub = new Mesh(
    track(new CylinderGeometry(radius * 0.24, radius * 0.24, width + 0.024, 12)),
    hubMat
  );
  hub.rotation.x = Math.PI / 2;
  wheelGroup.add(hub);

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const spoke = new Mesh(
      track(new BoxGeometry(radius * 0.11, radius * 0.52, width + 0.018)),
      hubMat
    );
    spoke.position.set(
      Math.cos(angle) * radius * 0.3,
      Math.sin(angle) * radius * 0.3,
      0
    );
    spoke.rotation.z = angle - Math.PI / 2;
    wheelGroup.add(spoke);
  }

  parent.add(wheelGroup);
  wheels.push(wheelGroup);
}

function buildVehicle(
  type: VehicleIllustrationKind,
  track: <T extends Disposable>(item: T) => T
): { group: Group; wheels: Group[]; beacon?: Mesh; roadMarks?: Mesh[] } {
  const group = new Group();
  const wheels: Group[] = [];

  const whiteMat = track(
    new MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.24, metalness: 0.22 })
  );
  const silverMat = track(
    new MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.22, metalness: 0.72 })
  );
  const emeraldMat = track(
    new MeshStandardMaterial({ color: 0x059669, roughness: 0.26, metalness: 0.5 })
  );
  const darkMat = track(
    new MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.38 })
  );
  const solarMat = track(
    new MeshStandardMaterial({ color: 0x0b1a2d, roughness: 0.14, metalness: 0.9 })
  );
  const glassMat = track(
    new MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      metalness: 0.85,
      transparent: true,
      opacity: 0.42,
    })
  );
  const tireMat = track(
    new MeshStandardMaterial({ color: 0x090d16, roughness: 0.85, metalness: 0.08 })
  );
  const rimMat = track(
    new MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.2, metalness: 0.85 })
  );
  const accentMat = track(
    new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      roughness: 0.28,
    })
  );
  const amberLightMat = track(
    new MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    })
  );
  const redLightMat = track(
    new MeshStandardMaterial({
      color: 0xfecaca,
      emissive: 0xef4444,
      emissiveIntensity: 1.25,
      roughness: 0.2,
    })
  );
  const seatMat = track(
    new MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.1 })
  );
  const stoneMat = track(
    new MeshStandardMaterial({ color: 0x334155, roughness: 0.8, metalness: 0.12 })
  );

  let beacon: Mesh | undefined;

  if (type === 'buggy' || type === 'parked-buggy') {
    // Base chassis
    const chassis = new Mesh(track(new BoxGeometry(3.1, 0.22, 1.38)), darkMat);
    chassis.position.set(0, 0.42, 0);
    group.add(chassis);

    // Lower body panels
    const lowerBody = new Mesh(track(new BoxGeometry(2.96, 0.42, 1.34)), whiteMat);
    lowerBody.position.set(0, 0.68, 0);
    group.add(lowerBody);

    // Emerald waist stripe
    const stripe = new Mesh(track(new BoxGeometry(3.0, 0.09, 1.37)), emeraldMat);
    stripe.position.set(0, 0.72, 0);
    group.add(stripe);

    // Front cowl hood
    const nose = new Mesh(track(new BoxGeometry(0.62, 0.52, 1.3)), emeraldMat);
    nose.position.set(1.22, 0.78, 0);
    nose.rotation.z = -0.18;
    group.add(nose);

    // 3 rows of seats
    [-0.82, -0.05, 0.7].forEach((sx) => {
      const cushion = new Mesh(track(new BoxGeometry(0.42, 0.12, 1.12)), seatMat);
      cushion.position.set(sx, 0.82, 0);
      group.add(cushion);
      const backrest = new Mesh(track(new BoxGeometry(0.1, 0.46, 1.12)), seatMat);
      backrest.position.set(sx - 0.16, 1.04, 0);
      group.add(backrest);
    });

    // Tinted panoramic windshield
    const windshield = new Mesh(track(new BoxGeometry(0.06, 0.78, 1.24)), glassMat);
    windshield.position.set(1.02, 1.32, 0);
    windshield.rotation.z = 0.2;
    group.add(windshield);

    // Tubular roof pillars
    [
      [1.0, 1.26, 0.6],
      [1.0, 1.26, -0.6],
      [0.0, 1.32, 0.6],
      [0.0, 1.32, -0.6],
      [-1.18, 1.32, 0.6],
      [-1.18, 1.32, -0.6],
    ].forEach(([px, py, pz]) => {
      const pillar = new Mesh(track(new CylinderGeometry(0.032, 0.032, 0.94, 10)), darkMat);
      pillar.position.set(px, py, pz);
      group.add(pillar);
    });

    // Canopy roof
    const roof = new Mesh(track(new BoxGeometry(2.65, 0.09, 1.36)), whiteMat);
    roof.position.set(-0.08, 1.78, 0);
    group.add(roof);

    // Solar panels on roof
    [-0.78, -0.2, 0.38].forEach((px) => {
      const panel = new Mesh(track(new BoxGeometry(0.5, 0.03, 1.06)), solarMat);
      panel.position.set(px, 1.84, 0);
      group.add(panel);
    });

    // GPS roof beacon
    beacon = new Mesh(track(new SphereGeometry(0.09, 16, 12)), accentMat);
    beacon.position.set(-0.08, 1.94, 0);
    group.add(beacon);

    // Headlights & taillights
    [0.44, -0.44].forEach((lz) => {
      const hl = new Mesh(track(new BoxGeometry(0.08, 0.14, 0.24)), amberLightMat);
      hl.position.set(1.52, 0.72, lz);
      group.add(hl);

      const tl = new Mesh(track(new BoxGeometry(0.08, 0.12, 0.26)), redLightMat);
      tl.position.set(-1.5, 0.74, lz);
      group.add(tl);
    });

    // Wheels
    [
      [1.04, 0.36, 0.72],
      [1.04, 0.36, -0.72],
      [-1.04, 0.36, 0.72],
      [-1.04, 0.36, -0.72],
    ].forEach(([wx, wy, wz]) =>
      addWheel(group, wx, wy, wz, 0.36, 0.22, track, wheels, tireMat, rimMat, accentMat)
    );

    // Optional Gate 1 arch for parked-buggy
    if (type === 'parked-buggy') {
      const leftPillar = new Mesh(track(new BoxGeometry(0.28, 2.7, 0.28)), stoneMat);
      leftPillar.position.set(-1.95, 1.35, -1.25);
      group.add(leftPillar);

      const rightPillar = new Mesh(track(new BoxGeometry(0.28, 2.7, 0.28)), stoneMat);
      rightPillar.position.set(-1.95, 1.35, 1.25);
      group.add(rightPillar);

      const lintel = new Mesh(track(new BoxGeometry(0.32, 0.34, 2.95)), stoneMat);
      lintel.position.set(-1.95, 2.66, 0);
      group.add(lintel);

      const gateAccent = new Mesh(track(new BoxGeometry(0.34, 0.08, 2.7)), emeraldMat);
      gateAccent.position.set(-1.95, 2.52, 0);
      group.add(gateAccent);

      [-1.25, 1.25].forEach((lz) => {
        const lamp = new Mesh(track(new SphereGeometry(0.11, 14, 12)), amberLightMat);
        lamp.position.set(-1.95, 2.86, lz);
        group.add(lamp);
      });
    }
  } else if (type === 'bike') {
    // Sleek commuter motorcycle
    const frame = new Mesh(track(new BoxGeometry(1.5, 0.16, 0.24)), darkMat);
    frame.position.set(0, 0.62, 0);
    group.add(frame);

    // Fuel tank
    const tank = new Mesh(track(new BoxGeometry(0.76, 0.32, 0.42)), emeraldMat);
    tank.position.set(0.26, 0.94, 0);
    tank.rotation.z = -0.14;
    group.add(tank);

    // Seat
    const seat = new Mesh(track(new BoxGeometry(1.05, 0.14, 0.34)), seatMat);
    seat.position.set(-0.36, 0.86, 0);
    group.add(seat);

    // Tail section
    const tail = new Mesh(track(new BoxGeometry(0.46, 0.14, 0.28)), darkMat);
    tail.position.set(-0.98, 0.92, 0);
    tail.rotation.z = 0.2;
    group.add(tail);

    const tailLight = new Mesh(track(new BoxGeometry(0.08, 0.09, 0.18)), redLightMat);
    tailLight.position.set(-1.2, 0.95, 0);
    group.add(tailLight);

    // Front forks & steering column
    [-0.12, 0.12].forEach((fz) => {
      const fork = new Mesh(track(new CylinderGeometry(0.032, 0.026, 0.88, 12)), silverMat);
      fork.position.set(0.9, 0.72, fz);
      fork.rotation.z = 0.32;
      group.add(fork);
    });

    // Handlebars
    const handlebar = new Mesh(track(new CylinderGeometry(0.026, 0.026, 0.82, 12)), darkMat);
    handlebar.rotation.x = Math.PI / 2;
    handlebar.position.set(0.72, 1.18, 0);
    group.add(handlebar);

    // Headlight
    const headlight = new Mesh(track(new CylinderGeometry(0.11, 0.11, 0.12, 18)), amberLightMat);
    headlight.rotation.z = Math.PI / 2;
    headlight.position.set(0.96, 1.0, 0);
    group.add(headlight);

    // Exhaust pipe
    const exhaust = new Mesh(track(new CylinderGeometry(0.05, 0.04, 1.15, 14)), silverMat);
    exhaust.rotation.z = Math.PI / 2 + 0.1;
    exhaust.position.set(-0.48, 0.44, 0.22);
    group.add(exhaust);

    // Spare ISI helmet resting on rear rack
    const helmet = new Mesh(track(new SphereGeometry(0.2, 20, 16)), whiteMat);
    helmet.position.set(-0.88, 1.16, 0);
    helmet.scale.set(1.08, 0.94, 0.98);
    group.add(helmet);

    const visor = new Mesh(
      track(new TorusGeometry(0.145, 0.035, 10, 20, Math.PI * 0.9)),
      glassMat
    );
    visor.position.set(-0.78, 1.16, 0);
    visor.rotation.y = Math.PI / 2;
    group.add(visor);

    const helmetRing = new Mesh(track(new TorusGeometry(0.21, 0.018, 8, 24)), accentMat);
    helmetRing.position.set(-0.88, 1.12, 0);
    helmetRing.rotation.x = Math.PI / 2;
    group.add(helmetRing);

    // Wheels
    addWheel(group, 1.02, 0.42, 0, 0.42, 0.14, track, wheels, tireMat, rimMat, accentMat);
    addWheel(group, -0.96, 0.42, 0, 0.42, 0.16, track, wheels, tireMat, rimMat, accentMat);
  } else if (type === 'car') {
    // Modern compact hatchback
    const lowerBody = new Mesh(track(new BoxGeometry(3.2, 0.56, 1.48)), silverMat);
    lowerBody.position.set(0, 0.62, 0);
    group.add(lowerBody);

    const cabin = new Mesh(track(new BoxGeometry(1.9, 0.58, 1.34)), silverMat);
    cabin.position.set(-0.16, 1.14, 0);
    group.add(cabin);

    const sideGlass = new Mesh(track(new BoxGeometry(1.66, 0.42, 1.38)), glassMat);
    sideGlass.position.set(-0.16, 1.15, 0);
    group.add(sideGlass);

    const windshield = new Mesh(track(new BoxGeometry(0.08, 0.52, 1.28)), glassMat);
    windshield.position.set(0.84, 1.1, 0);
    windshield.rotation.z = 0.45;
    group.add(windshield);

    const stripe = new Mesh(track(new BoxGeometry(3.22, 0.07, 1.5)), emeraldMat);
    stripe.position.set(0, 0.54, 0);
    group.add(stripe);

    const roofRack = new Mesh(track(new BoxGeometry(1.4, 0.05, 0.92)), darkMat);
    roofRack.position.set(-0.2, 1.46, 0);
    group.add(roofRack);

    [0.48, -0.48].forEach((lz) => {
      const hl = new Mesh(track(new BoxGeometry(0.08, 0.14, 0.28)), amberLightMat);
      hl.position.set(1.6, 0.68, lz);
      group.add(hl);

      const tl = new Mesh(track(new BoxGeometry(0.08, 0.15, 0.3)), redLightMat);
      tl.position.set(-1.6, 0.72, lz);
      group.add(tl);
    });

    [
      [1.02, 0.36, 0.76],
      [1.02, 0.36, -0.76],
      [-1.02, 0.36, 0.76],
      [-1.02, 0.36, -0.76],
    ].forEach(([wx, wy, wz]) =>
      addWheel(group, wx, wy, wz, 0.36, 0.22, track, wheels, tireMat, rimMat, accentMat)
    );
  } else {
    // Electric E-Auto three-wheeler
    const base = new Mesh(track(new BoxGeometry(2.35, 0.22, 1.26)), darkMat);
    base.position.set(-0.08, 0.38, 0);
    group.add(base);

    const lowerBody = new Mesh(track(new BoxGeometry(2.1, 0.44, 1.22)), whiteMat);
    lowerBody.position.set(-0.14, 0.68, 0);
    group.add(lowerBody);

    const frontCowl = new Mesh(track(new BoxGeometry(0.62, 0.62, 1.02)), emeraldMat);
    frontCowl.position.set(0.86, 0.74, 0);
    frontCowl.rotation.z = -0.18;
    group.add(frontCowl);

    const stripe = new Mesh(track(new BoxGeometry(2.14, 0.1, 1.24)), emeraldMat);
    stripe.position.set(-0.14, 0.66, 0);
    group.add(stripe);

    const windshield = new Mesh(track(new BoxGeometry(0.06, 0.62, 1.08)), glassMat);
    windshield.position.set(0.72, 1.28, 0);
    windshield.rotation.z = 0.22;
    group.add(windshield);

    [
      [0.64, 1.24, 0.56],
      [0.64, 1.24, -0.56],
      [-1.08, 1.24, 0.56],
      [-1.08, 1.24, -0.56],
    ].forEach(([px, py, pz]) => {
      const pillar = new Mesh(track(new CylinderGeometry(0.028, 0.028, 0.88, 10)), darkMat);
      pillar.position.set(px, py, pz);
      group.add(pillar);
    });

    const roof = new Mesh(track(new BoxGeometry(1.98, 0.08, 1.22)), whiteMat);
    roof.position.set(-0.22, 1.68, 0);
    group.add(roof);

    [-0.65, -0.15, 0.35].forEach((px) => {
      const panel = new Mesh(track(new BoxGeometry(0.42, 0.03, 0.92)), solarMat);
      panel.position.set(px, 1.74, 0);
      group.add(panel);
    });

    const headlight = new Mesh(track(new SphereGeometry(0.11, 16, 12)), amberLightMat);
    headlight.position.set(1.16, 0.66, 0);
    group.add(headlight);

    [0.42, -0.42].forEach((lz) => {
      const tl = new Mesh(track(new BoxGeometry(0.08, 0.12, 0.22)), redLightMat);
      tl.position.set(-1.2, 0.68, lz);
      group.add(tl);
    });

    // 3 wheels: 1 front, 2 rear
    addWheel(group, 0.98, 0.31, 0, 0.31, 0.16, track, wheels, tireMat, rimMat, accentMat);
    addWheel(group, -0.82, 0.31, 0.64, 0.31, 0.18, track, wheels, tireMat, rimMat, accentMat);
    addWheel(group, -0.82, 0.31, -0.64, 0.31, 0.18, track, wheels, tireMat, rimMat, accentMat);
  }

  return { group, wheels, beacon };
}

export const ThreeDVehicleShowcase: React.FC<ThreeDVehicleShowcaseProps> = ({
  type,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const disposables: Disposable[] = [];
    const track = <T extends Disposable>(item: T): T => {
      disposables.push(item);
      return item;
    };

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglReady(false);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 300;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x07120e);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    scene.background = new Color(0x07120e);
    scene.fog = new Fog(0x07120e, 7, 16);

    const camera = new PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(3.8, 2.05, 4.35);
    camera.lookAt(0, 0.85, 0);

    // Balanced studio lighting
    scene.add(new AmbientLight(0xd1fae5, 0.65));
    scene.add(new HemisphereLight(0x93c5fd, 0x052e16, 0.85));

    const keyLight = new DirectionalLight(0xfffbeb, 1.9);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimLight = new DirectionalLight(0x34d399, 1.1);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    const underGlow = new PointLight(0x10b981, 1.4, 7);
    underGlow.position.set(0, 0.35, 0.2);
    scene.add(underGlow);

    // Studio ground plane
    const ground = new Mesh(
      track(new PlaneGeometry(26, 26)),
      track(new MeshStandardMaterial({ color: 0x0a1612, roughness: 0.78, metalness: 0.22 }))
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    // Subtle circular turntable ring
    const ring = new Mesh(
      track(new TorusGeometry(2.35, 0.018, 8, 72)),
      track(
        new MeshStandardMaterial({
          color: 0x34d399,
          emissive: 0x10b981,
          emissiveIntensity: 0.45,
          roughness: 0.3,
        })
      )
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    // Moving road stripes for non-parked vehicles
    const roadMarks: Mesh[] = [];
    if (type !== 'parked-buggy') {
      const dashMat = track(
        new MeshStandardMaterial({
          color: 0x6ee7b7,
          emissive: 0x10b981,
          emissiveIntensity: 0.22,
          roughness: 0.6,
        })
      );
      for (let i = -3; i <= 3; i++) {
        const dash = new Mesh(track(new BoxGeometry(0.95, 0.012, 0.09)), dashMat);
        dash.position.set(i * 1.9, 0.012, 1.5);
        scene.add(dash);
        roadMarks.push(dash);
      }
    }

    const { group: vehicle, wheels, beacon } = buildVehicle(type, track);
    scene.add(vehicle);

    // Pointer drag orbit
    let isDragging = false;
    let lastX = 0;
    let targetYaw = -0.35;
    let currentYaw = -0.35;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      container.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      targetYaw += dx * 0.0085;
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || width;
      const h = container.clientHeight || height;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTime = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!isDragging && !prefersReduced) {
        targetYaw += dt * 0.28;
      }
      currentYaw += (targetYaw - currentYaw) * 0.08;
      vehicle.rotation.y = currentYaw;

      if (!prefersReduced) {
        if (type !== 'parked-buggy') {
          vehicle.position.y = Math.sin(now * 0.0042) * 0.024;
          wheels.forEach((w) => {
            w.rotation.z -= dt * 3.8;
          });
          roadMarks.forEach((dash) => {
            dash.position.x -= dt * 3.2;
            if (dash.position.x < -6.6) dash.position.x += 13.3;
          });
        }
        if (beacon) {
          const mat = beacon.material as MeshStandardMaterial;
          mat.emissiveIntensity = 0.65 + Math.sin(now * 0.006) * 0.45;
        }
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [type]);

  if (!webglReady) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl bg-[#07120e] text-xs font-mono text-emerald-200 ${className}`}
      >
        Interactive 3D view requires WebGL.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`Interactive 3D animated ${type} vehicle model`}
      className={`cursor-grab overflow-hidden bg-[#07120e] active:cursor-grabbing ${className}`}
    />
  );
};
