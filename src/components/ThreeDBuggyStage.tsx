import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export const ThreeDBuggyStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed] = useState(() => {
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
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 260;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(3.4, 2.2, 4.2);
    camera.lookAt(0, 0.3, 0);

    // Studio Lighting (Emerald + Warm Amber Rim)
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const emeraldLight = new THREE.PointLight(0x10b981, 18, 18);
    emeraldLight.position.set(2.5, 3, 2);
    scene.add(emeraldLight);

    const amberLight = new THREE.PointLight(0xf59e0b, 14, 18);
    amberLight.position.set(-3, 2, -2);
    scene.add(amberLight);

    // Glowing Emerald Track Ring
    const ringGeo = new THREE.TorusGeometry(1.75, 0.04, 16, 80);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.6,
      roughness: 0.3,
    });
    const trackRing = new THREE.Mesh(ringGeo, ringMat);
    trackRing.rotation.x = Math.PI / 2;
    scene.add(trackRing);

    // Procedural Electric Campus Buggy Group
    const buggy = new THREE.Group();
    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.42, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.25, metalness: 0.45 })
    );
    chassis.position.y = 0.35;
    buggy.add(chassis);

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.45, 0.78),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.15 })
    );
    canopy.position.set(-0.05, 0.78, 0);
    buggy.add(canopy);

    const wheelGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.12, 20);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
    const wheels: THREE.Mesh[] = [];
    [
      [-0.48, 0.18, 0.45],
      [0.48, 0.18, 0.45],
      [-0.48, 0.18, -0.45],
      [0.48, 0.18, -0.45],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      buggy.add(wheel);
      wheels.push(wheel);
    });

    // Warm Amber Headlights
    const headlightGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const headlightMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
    });
    [-0.25, 0.25].forEach((hz) => {
      const hl = new THREE.Mesh(headlightGeo, headlightMat);
      hl.position.set(0.76, 0.38, hz);
      buggy.add(hl);
    });

    scene.add(buggy);

    let pointerX = 0;
    let pointerY = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.35;
    };
    container.addEventListener('pointermove', handlePointerMove);

    let frameId = 0;
    let angle = 0;
    const animate = () => {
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
      }
      renderer?.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    const handleResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="h-56 rounded-2xl bg-[#090D16] border border-emerald-500/30 flex items-center justify-center text-xs font-mono text-emerald-400">
        🛺 3D Campus Buggy Preview
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#090D16] via-[#0F172A] to-[#090D16] border border-emerald-500/30 overflow-hidden shadow-inner">
      <div ref={containerRef} className="w-full h-56 cursor-grab active:cursor-grabbing" />
      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono font-bold text-emerald-300 pointer-events-none">
        THREE.JS LIVE 3D STAGE
      </span>
    </div>
  );
};
