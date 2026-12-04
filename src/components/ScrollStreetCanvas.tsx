import React, { useEffect, useRef } from 'react';

export const ScrollStreetCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d', { alpha: false });
    if (!canvas || !context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let scrollProgress = 0;
    let targetScrollProgress = 0;
    let dark = document.documentElement.classList.contains('dark');

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      targetScrollProgress = window.scrollY / maxScroll;
    };

    const draw = (time: number) => {
      const ctx = context;
      scrollProgress += (targetScrollProgress - scrollProgress) * 0.12;
      const horizon = height * 0.43;
      const scroll = scrollProgress * 120;
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, dark ? '#090D16' : '#FDF8EE');
      sky.addColorStop(0.65, dark ? '#131C31' : '#F3E7CE');
      sky.addColorStop(1, dark ? '#111827' : '#E8D6B6');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = dark ? 'rgba(126, 160, 202, .10)' : 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.ellipse(width * 0.52, horizon, width * 0.44, height * 0.15, 0, 0, Math.PI * 2);
      ctx.fill();

      const hill = (offset: number, color: string, amplitude: number) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, horizon + height * 0.05);
        for (let x = 0; x <= width + 20; x += 20) {
          const y = horizon + Math.sin((x + offset) / (width * 0.1)) * amplitude
            + Math.sin((x + offset) / (width * 0.035)) * amplitude * 0.2;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.lineTo(0, height);
        ctx.closePath();
        ctx.fill();
      };
      hill(scroll * 0.08, dark ? '#1B2A3A' : '#D9D4B5', height * 0.025);
      hill(scroll * 0.16, dark ? '#172334' : '#C7C4A5', height * 0.035);

      const buildingColor = dark ? '#182438' : '#D4B89A';
      const accentColor = dark ? '#25374B' : '#B58E70';
      for (let side = 0; side < 2; side += 1) {
        const x = side === 0 ? 0 : width * 0.84;
        for (let i = 0; i < 5; i += 1) {
          const depth = ((i * 34 + scroll * 0.65) % 190) / 190;
          const y = horizon - height * 0.09 + depth * height * 0.5;
          const size = 0.3 + depth * 1.25;
          const w = width * 0.08 * size;
          const h = height * 0.1 * size;
          const bx = side === 0 ? x + i * width * 0.012 : x - w + i * width * 0.012;
          ctx.fillStyle = i % 2 ? buildingColor : accentColor;
          ctx.globalAlpha = 0.35 + depth * 0.3;
          ctx.fillRect(bx, y - h, w, h);
          ctx.globalAlpha = 1;
          ctx.fillStyle = dark ? '#E1B96E' : '#FFF3D7';
          for (let r = 0; r < 2; r += 1) {
            for (let c = 0; c < 2; c += 1) {
              ctx.globalAlpha = 0.35 + depth * 0.4;
              ctx.fillRect(bx + w * (0.18 + c * 0.38), y - h + h * (0.2 + r * 0.38), Math.max(2, w * 0.12), Math.max(2, h * 0.1));
            }
          }
          ctx.globalAlpha = 1;
        }
      }

      const roadTop = horizon + height * 0.035;
      ctx.fillStyle = dark ? '#202C3A' : '#686B68';
      ctx.beginPath();
      ctx.moveTo(width * 0.47, roadTop);
      ctx.lineTo(width * 0.53, roadTop);
      ctx.lineTo(width * 1.08, height);
      ctx.lineTo(-width * 0.08, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = dark ? '#34404A' : '#A69C86';
      ctx.beginPath();
      ctx.moveTo(width * 0.44, roadTop);
      ctx.lineTo(width * 0.47, roadTop);
      ctx.lineTo(-width * 0.08, height);
      ctx.lineTo(-width * 0.22, height);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(width * 0.53, roadTop);
      ctx.lineTo(width * 0.56, roadTop);
      ctx.lineTo(width * 1.22, height);
      ctx.lineTo(width * 1.08, height);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 9; i += 1) {
        const depth = ((i * 24 + scroll * 1.5) % 220) / 220;
        const y = roadTop + depth * depth * (height - roadTop);
        const dashH = 2 + depth * 18;
        const dashW = 1 + depth * 3;
        ctx.fillStyle = dark ? 'rgba(243, 230, 198, .6)' : 'rgba(255, 246, 224, .85)';
        const laneSpread = width * 0.28 * depth * depth;
        ctx.fillRect(width / 2 - laneSpread - dashW / 2, y, dashW, dashH);
        ctx.fillRect(width / 2 - dashW / 2, y, dashW, dashH);
        ctx.fillRect(width / 2 + laneSpread - dashW / 2, y, dashW, dashH);
      }

      // Repeating signboards, trees and small cars imply forward travel without a 3D runtime.
      const signs = ['CHAI', 'TIFFIN', 'MEDICAL', 'XEROX'];
      for (let i = 0; i < signs.length; i += 1) {
        const depth = ((i * 78 + scroll * 1.1 + 16) % 330) / 330;
        const y = horizon + height * 0.04 + depth * depth * height * 0.48;
        const side = i % 2 === 0 ? 1 : -1;
        const x = width / 2 + side * (width * (0.08 + depth * 0.56));
        const scale = 0.4 + depth * 1.6;
        const signW = 52 * scale;
        const signH = 17 * scale;
        ctx.fillStyle = dark ? '#192739' : '#FFF9EC';
        ctx.fillRect(x - signW / 2, y - signH, signW, signH);
        ctx.strokeStyle = dark ? '#43604F' : '#C99650';
        ctx.lineWidth = Math.max(1, scale);
        ctx.strokeRect(x - signW / 2, y - signH, signW, signH);
        ctx.fillStyle = dark ? '#F3C96F' : '#8B3A2D';
        ctx.font = `700 ${Math.max(5, 7 * scale)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText(signs[i], x, y - signH * 0.35);

        const treeX = width / 2 + side * (width * (0.11 + depth * 0.48));
        ctx.fillStyle = dark ? '#324B43' : '#647B5E';
        ctx.beginPath();
        ctx.arc(treeX, y - signH * 1.6, 8 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = dark ? '#554B3C' : '#88765C';
        ctx.fillRect(treeX - scale, y - signH * 0.9, 2 * scale, 9 * scale);
      }

      const gateX = width * 0.22;
      const gateY = horizon + height * 0.07 + ((scroll * 0.85) % (height * 0.31));
      const gateScale = Math.min(1.1, 0.25 + (gateY - horizon) / (height * 0.4));
      ctx.fillStyle = dark ? '#8A4F47' : '#A64F3D';
      ctx.fillRect(gateX, gateY - 38 * gateScale, 7 * gateScale, 38 * gateScale);
      ctx.fillRect(gateX + 48 * gateScale, gateY - 38 * gateScale, 7 * gateScale, 38 * gateScale);
      ctx.fillRect(gateX - 4 * gateScale, gateY - 43 * gateScale, 63 * gateScale, 8 * gateScale);
      ctx.fillStyle = dark ? '#F4D6A0' : '#FFF9E8';
      ctx.font = `700 ${Math.max(5, 6 * gateScale)}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText('COLLEGE GATE', gateX + 28 * gateScale, gateY - 31 * gateScale);

      for (let i = 0; i < 3; i += 1) {
        const personX = gateX + (12 + i * 16) * gateScale;
        const footY = gateY + 2 * gateScale;
        ctx.fillStyle = i === 1 ? '#D7865B' : '#39766A';
        ctx.beginPath();
        ctx.arc(personX, footY - 12 * gateScale, 3 * gateScale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(personX - 2 * gateScale, footY - 9 * gateScale, 4 * gateScale, 8 * gateScale);
        ctx.strokeStyle = dark ? '#E6D7BC' : '#66594A';
        ctx.lineWidth = Math.max(1, gateScale);
        ctx.beginPath();
        ctx.moveTo(personX, footY - gateScale);
        ctx.lineTo(personX - 3 * gateScale, footY + 3 * gateScale);
        ctx.moveTo(personX, footY - gateScale);
        ctx.lineTo(personX + 3 * gateScale, footY + 3 * gateScale);
        ctx.stroke();
      }

      const trafficDrift = Math.sin(time / 1600) * width * 0.012;
      const carX = width * 0.38 + trafficDrift;
      const carY = height * 0.69;
      ctx.fillStyle = '#D8784A';
      ctx.fillRect(carX - 19, carY - 8, 38, 13);
      ctx.fillStyle = dark ? '#D8E9E8' : '#F7F1DE';
      ctx.fillRect(carX - 11, carY - 14, 23, 8);
      ctx.fillStyle = '#17212B';
      ctx.fillRect(carX - 8, carY - 12, 17, 5);
      ctx.fillStyle = '#101820';
      ctx.beginPath();
      ctx.arc(carX - 12, carY + 6, 4, 0, Math.PI * 2);
      ctx.arc(carX + 12, carY + 6, 4, 0, Math.PI * 2);
      ctx.fill();

      const scooterX = width * 0.59 - trafficDrift;
      const scooterY = height * 0.61;
      ctx.strokeStyle = '#E5B64D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(scooterX - 7, scooterY + 4, 4, 0, Math.PI * 2);
      ctx.arc(scooterX + 8, scooterY + 4, 4, 0, Math.PI * 2);
      ctx.moveTo(scooterX - 7, scooterY + 4);
      ctx.lineTo(scooterX + 2, scooterY - 3);
      ctx.lineTo(scooterX + 8, scooterY + 4);
      ctx.stroke();
      ctx.fillStyle = '#243943';
      ctx.beginPath();
      ctx.arc(scooterX + 2, scooterY - 10, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E98B59';
      ctx.fillRect(scooterX - 1, scooterY - 7, 6, 8);

      const buggyX = width * (0.55 + Math.sin(time / 1800) * 0.035);
      const buggyY = height * 0.78;
      ctx.fillStyle = dark ? 'rgba(3, 7, 18, .24)' : 'rgba(22, 24, 21, .2)';
      ctx.beginPath();
      ctx.ellipse(buggyX, buggyY + 13, 35, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10B981';
      ctx.fillRect(buggyX - 28, buggyY - 8, 56, 20);
      ctx.fillStyle = dark ? '#D8E9E8' : '#F7F1DE';
      ctx.fillRect(buggyX - 14, buggyY - 19, 28, 12);
      ctx.fillStyle = '#17212B';
      ctx.fillRect(buggyX - 11, buggyY - 17, 22, 8);
      ctx.fillStyle = '#101820';
      ctx.beginPath();
      ctx.arc(buggyX - 18, buggyY + 12, 5, 0, Math.PI * 2);
      ctx.arc(buggyX + 18, buggyY + 12, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = dark ? 'rgba(9,13,22,.20)' : 'rgba(253,248,238,.20)';
      ctx.fillRect(0, 0, width, height);
      frame = window.requestAnimationFrame(draw);
    };

    const themeObserver = new MutationObserver(() => {
      dark = document.documentElement.classList.contains('dark');
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    resize();
    updateScroll();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', updateScroll, { passive: true });
    frame = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateScroll);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <div aria-hidden="true" className="street-world-stage pointer-events-none sticky top-0 z-0 -mb-[100svh] h-[100svh] w-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-35 dark:opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--bg-canvas)]/80" />
    </div>
  );
};
