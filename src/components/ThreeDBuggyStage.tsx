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
  WebGLRenderer,
} from 'three';

export const ThreeDBuggyStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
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
    const container = containerRef.current;
    if (!container || webglFailed) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
      h: Math.max(180, container.clientHeight || 224),
    });

    const { w: initW, h: initH } = getSize();
    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(42, initW / initH, 0.1, 100);
    camera.position.set(3.4, 2.2, 4.2);
    camera.lookAt(0, 0.35, 0);

    // Studio Lighting (Emerald + Warm Amber Rim)
    scene.add(new AmbientLight(0xffffff, 0.75));
    const emeraldLight = new PointLight(0x10b981, 18, 18);
    emeraldLight.position.set(2.5, 3, 2);
    scene.add(emeraldLight);

    const amberLight = new PointLight(0xf59e0b, 14, 18);
    amberLight.position.set(-3, 2, -2);
    scene.add(amberLight);

    // Glowing Emerald Track Ring
    const ringGeo = new TorusGeometry(1.75, 0.04, 16, 80);
    const ringMat = new MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const trackRing = new Mesh(ringGeo, ringMat);
    trackRing.rotation.x = Math.PI / 2;
    scene.add(trackRing);

    // Procedural Electric Campus Buggy Group
    const buggy = new Group();
    const chassisGeo = new BoxGeometry(1.5, 0.42, 0.85);
    const chassisMat = new MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.25,
      metalness: 0.45,
    });
    const chassis = new Mesh(chassisGeo, chassisMat);
    chassis.position.y = 0.35;
    buggy.add(chassis);

    const canopyGeo = new BoxGeometry(1.1, 0.45, 0.78);
    const canopyMat = new MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.2,
      metalness: 0.15,
    });
    const canopy = new Mesh(canopyGeo, canopyMat);
    canopy.position.set(-0.05, 0.78, 0);
    buggy.add(canopy);

    const wheelGeo = new CylinderGeometry(0.18, 0.18, 0.12, 20);
    const wheelMat = new MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.6,
    });
    const wheels: Mesh[] = [];
    [
      [-0.48, 0.18, 0.45],
      [0.48, 0.18, 0.45],
      [-0.48, 0.18, -0.45],
      [0.48, 0.18, -0.45],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new Mesh(wheelGeo, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      buggy.add(wheel);
      wheels.push(wheel);
    });

    // Warm Amber Headlights
    const headlightGeo = new SphereGeometry(0.08, 12, 12);
    const headlightMat = new MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
    });
    [-0.25, 0.25].forEach((hz) => {
      const hl = new Mesh(headlightGeo, headlightMat);
      hl.position.set(0.76, 0.38, hz);
      buggy.add(hl);
    });

    scene.add(buggy);

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };
    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    let frameId = 0;
    let angle = 0;
    let isDisposed = false;

    const animate = () => {
      if (isDisposed || !renderer) return;
      if (!prefersReduced) {
        angle += 0.012;
        buggy.position.x = Math.cos(angle) * 1.75;
        buggy.position.z = Math.sin(angle) * 1.75;
        buggy.rotation.y = -angle + Math.PI / 2;
        wheels.forEach((w) => {
          w.rotation.y += 0.08;
        });
        camera.position.x += (3.4 + pointerX - camera.position.x) * 0.06;
        camera.position.y += (2.2 - pointerY - camera.position.y) * 0.06;
        camera.lookAt(0, 0.35, 0);
      } else {
        buggy.position.set(1.75, 0, 0);
        buggy.rotation.y = Math.PI / 2;
      }
      renderer.render(scene, camera);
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
      if (prefersReduced) renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);

      ringGeo.dispose();
      ringMat.dispose();
      chassisGeo.dispose();
      chassisMat.dispose();
      canopyGeo.dispose();
      canopyMat.dispose();
      wheelGeo.dispose();
      wheelMat.dispose();
      headlightGeo.dispose();
      headlightMat.dispose();

      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, [webglFailed]);

  if (webglFailed) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-emerald-500/30 bg-[#090D16] font-mono text-xs text-emerald-400">
        3D Campus Buggy Preview
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#090D16] via-[#0F172A] to-[#090D16] shadow-inner">
      <div
        ref={containerRef}
        className="h-56 w-full cursor-grab active:cursor-grabbing"
      />
      <span className="pointer-events-none absolute left-3 top-3 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-300">
        THREE.JS LIVE 3D STAGE
      </span>
    </div>
  );
};