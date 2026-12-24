import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { audioEngine } from '../lib/audioEngine';

export type StormMode = 'calm' | 'festive' | 'blizzard';

export interface SnowCanvasHandle {
  triggerBurst: (x: number, y: number, kind?: 'gift' | 'vip' | 'sparkle') => void;
  triggerGlobeShake: () => void;
}

interface SnowCanvasProps {
  stormMode: StormMode;
  windKmh?: number;
  windDirection?: 1 | -1;
}

interface Flake3D {
  x: number; // world X centered around 0
  y: number; // world Y centered around 0
  z: number; // depth (70 = super close, 1080 = far horizon)
  vx: number;
  vy: number;
  vz: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
  phaseSpeed: number;
  kind: 'dust' | 'crystal' | 'bokeh';
}

interface FrostWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface TrailSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  rotation: number;
  vr: number;
  life: number;
  maxLife: number;
  color: string;
  shape: 'star' | 'confetti' | 'crystal' | 'spark';
}

const FOV = 440;
const Z_NEAR = 72;
const Z_FAR = 1120;

export const SnowCanvas = forwardRef<SnowCanvasHandle, SnowCanvasProps>(function SnowCanvas(
  { stormMode, windKmh = 12, windDirection = 1 },
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stormRef = useRef({ stormMode, windKmh, windDirection });
  stormRef.current = { stormMode, windKmh, windDirection };

  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    prevX: -9999,
    prevY: -9999,
    vx: 0,
    vy: 0,
    active: false,
    pressing: false,
    lastSpawn: 0,
  });

  const swirlRef = useRef({ energy: 0, gustX: 0, beat: 0 });
  const wavesRef = useRef<FrostWave[]>([]);
  const burstsRef = useRef<BurstParticle[]>([]);
  const trailsRef = useRef<TrailSpark[]>([]);

  useImperativeHandle(ref, () => ({
    triggerBurst(x: number, y: number, kind: 'gift' | 'vip' | 'sparkle' = 'gift') {
      const palette =
        kind === 'vip'
          ? ['#FFE082', '#FFB703', '#FFF8E1', '#F59E0B', '#FFFFFF']
          : kind === 'sparkle'
            ? ['#FFE082', '#FFB703', '#E0F2FE', '#FFFFFF', '#34D399']
            : ['#FFB703', '#FFE082', '#D90429', '#10B981', '#38BDF8', '#FFFFFF'];

      const count = kind === 'gift' ? 165 : kind === 'vip' ? 95 : 42;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (kind === 'sparkle' ? 2.2 : 3.8) + Math.random() * (kind === 'gift' ? 13 : 8);
        const shapes: BurstParticle['shape'][] =
          kind === 'vip'
            ? ['star', 'spark', 'star', 'crystal']
            : ['confetti', 'star', 'crystal', 'spark'];
        burstsRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === 'gift' ? 4.6 : 2.2),
          gravity: kind === 'sparkle' ? 0.05 : 0.13 + Math.random() * 0.06,
          size: 4 + Math.random() * 9.5,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          life: 0,
          maxLife: 72 + Math.random() * 68,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }
      wavesRef.current.push({
        x,
        y,
        radius: 12,
        maxRadius: kind === 'gift' ? 290 : 165,
        alpha: 0.72,
        color: kind === 'vip' ? '#FFD166' : '#BAE6FD',
      });
    },
    triggerGlobeShake() {
      swirlRef.current.energy = Math.min(2.6, swirlRef.current.energy + 1.85);
      swirlRef.current.gustX = (Math.random() > 0.5 ? 1 : -1) * 18;
      wavesRef.current.push({
        x: window.innerWidth * 0.5,
        y: window.innerHeight * 0.5,
        radius: 26,
        maxRadius: Math.max(window.innerWidth, window.innerHeight) * 0.58,
        alpha: 0.55,
        color: '#E0F2FE',
      });
    },
  }));

  useEffect(() => {
    const unsub = audioEngine.subscribeBeat((intensity) => {
      swirlRef.current.beat = Math.max(swirlRef.current.beat, intensity);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const makeFlake = (randomZ = true): Flake3D => {
      const z = randomZ ? Z_NEAR + Math.random() * (Z_FAR - Z_NEAR) : Z_FAR - Math.random() * 140;
      const spreadX = Math.max(1200, width * 1.9);
      const spreadY = Math.max(900, height * 1.7);
      const roll = Math.random();
      const kind: Flake3D['kind'] = roll < 0.14 ? 'crystal' : roll < 0.34 ? 'bokeh' : 'dust';
      return {
        x: (Math.random() - 0.5) * spreadX,
        y: (Math.random() - 0.5) * spreadY,
        z,
        vx: 0,
        vy: kind === 'bokeh' ? 2.1 + Math.random() * 1.7 : 1.15 + Math.random() * 1.45,
        vz: -(0.85 + Math.random() * 1.65),
        size: kind === 'bokeh' ? 4.4 + Math.random() * 4.4 : kind === 'crystal' ? 4.2 + Math.random() * 3.4 : 1.5 + Math.random() * 2.2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.035,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: 0.012 + Math.random() * 0.022,
        kind,
      };
    };

    const isMobile = width < 768;
    const totalFlakes = isMobile ? 150 : 265;
    const flakes: Flake3D[] = Array.from({ length: totalFlakes }, () => makeFlake(true));

    const spawnTrail = (x: number, y: number, fast: boolean) => {
      const colors = fast ? ['#E0F2FE', '#FFE082', '#FFFFFF', '#7DD3FC'] : ['#FFE082', '#FFB703', '#BAE6FD', '#FFFFFF', '#A7F3D0'];
      trailsRef.current.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 1.3,
        vy: -0.45 - Math.random() * 1.0,
        size: (fast ? 3.2 : 2.1) + Math.random() * 3.8,
        life: 0,
        maxLife: 24 + Math.random() * 22,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      const p = pointerRef.current;
      if (p.prevX > -5000) {
        p.vx = Math.max(-42, Math.min(42, e.clientX - p.prevX));
        p.vy = Math.max(-42, Math.min(42, e.clientY - p.prevY));
      }
      p.prevX = e.clientX;
      p.prevY = e.clientY;
      p.x = e.clientX;
      p.y = e.clientY;
      p.active = true;

      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 18) {
        swirlRef.current.gustX += p.vx * 0.035;
        swirlRef.current.gustX = Math.max(-20, Math.min(20, swirlRef.current.gustX));
      }

      const now = performance.now();
      if (!prefersReducedMotion && now - p.lastSpawn > (p.pressing ? 18 : 30) && trailsRef.current.length < 85) {
        p.lastSpawn = now;
        spawnTrail(e.clientX, e.clientY, p.pressing || speed > 20);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerRef.current.pressing = true;
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.active = true;
      if (!prefersReducedMotion && wavesRef.current.length < 8) {
        wavesRef.current.push({
          x: e.clientX,
          y: e.clientY,
          radius: 8,
          maxRadius: 155,
          alpha: 0.52,
          color: '#7DD3FC',
        });
      }
    };

    const onPointerUp = () => {
      pointerRef.current.pressing = false;
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.pressing = false;
      pointerRef.current.prevX = -9999;
      pointerRef.current.prevY = -9999;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    let rafId = 0;

    const drawStar = (cx: number, cy: number, r: number, color: string) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.36;
        const a = (i * Math.PI) / 4;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    const drawCrystal = (cx: number, cy: number, r: number, color: string, lw = 1.2) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        const dx = Math.cos(a) * r;
        const dy = Math.sin(a) * r;
        ctx.beginPath();
        ctx.moveTo(cx - dx, cy - dy);
        ctx.lineTo(cx + dx, cy + dy);
        ctx.stroke();
        if (r > 5) {
          const branch = r * 0.32;
          const bx = Math.cos(a) * (r * 0.62);
          const by = Math.sin(a) * (r * 0.62);
          const p1 = a + 0.72;
          const p2 = a - 0.72;
          ctx.beginPath();
          ctx.moveTo(cx + bx, cy + by);
          ctx.lineTo(cx + bx + Math.cos(p1) * branch, cy + by + Math.sin(p1) * branch);
          ctx.moveTo(cx + bx, cy + by);
          ctx.lineTo(cx + bx + Math.cos(p2) * branch, cy + by + Math.sin(p2) * branch);
          ctx.moveTo(cx - bx, cy - by);
          ctx.lineTo(cx - bx - Math.cos(p1) * branch, cy - by - Math.sin(p1) * branch);
          ctx.moveTo(cx - bx, cy - by);
          ctx.lineTo(cx - bx - Math.cos(p2) * branch, cy - by - Math.sin(p2) * branch);
          ctx.stroke();
        }
      }
    };

    let t = 0;

    const render = () => {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      const p = pointerRef.current;
      const swirl = swirlRef.current;
      const { stormMode: mode, windKmh: wKmh, windDirection: dir } = stormRef.current;

      // Decay dynamic impulses
      p.vx *= 0.88;
      p.vy *= 0.88;
      swirl.energy *= 0.985;
      swirl.gustX *= 0.965;
      swirl.beat *= 0.92;

      const modeMult = mode === 'calm' ? 0.52 : mode === 'blizzard' ? 2.15 : 1.05;
      const windFromApi = Math.min(2.6, Math.max(0.25, wKmh / 16));
      const baseWindX = dir * (mode === 'blizzard' ? 4.4 : mode === 'festive' ? 1.5 : 0.45) * (0.65 + windFromApi * 0.45);
      const waveWindX = Math.sin(t * 0.55) * (mode === 'blizzard' ? 2.1 : 0.65);
      const windX = baseWindX + waveWindX + swirl.gustX;
      const camX = p.active ? ((p.x / width) - 0.5) * 90 : Math.sin(t * 0.25) * 24;
      const camY = p.active ? ((p.y / height) - 0.5) * 55 : Math.cos(t * 0.22) * 14;
      const halfW = width * 0.5;
      const halfH = height * 0.5;
      const activeCount = mode === 'calm' ? Math.floor(flakes.length * 0.58) : mode === 'blizzard' ? flakes.length : Math.floor(flakes.length * 0.82);
      const beatBoost = 1 + swirl.beat * 0.22;

      // 1. Subtle 3D Frost Shockwaves (touch / burst ripples)
      const waves = wavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const w = waves[i];
        w.radius += (w.maxRadius - w.radius) * 0.11 + 2.4;
        w.alpha *= 0.925;
        if (w.alpha < 0.02 || w.radius >= w.maxRadius) {
          waves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = w.alpha;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      // 2. True 3D Perspective Snowflakes
      const swirlActive = swirl.energy > 0.05;
      for (let i = 0; i < activeCount; i++) {
        const f = flakes[i];

        if (!prefersReducedMotion) {
          f.phase += f.phaseSpeed;
          f.rot += f.vRot * modeMult;

          if (swirlActive) {
            const ang = Math.atan2(f.y, f.x);
            const r = Math.hypot(f.x, f.y) + 1;
            const vortex = swirl.energy * 9.5;
            f.vx += (-Math.sin(ang) * vortex) / (0.35 + r * 0.0025);
            f.vy += (Math.cos(ang) * vortex * 0.48 - 1.2 * swirl.energy) / (0.45 + r * 0.003);
            f.vz -= swirl.energy * 0.65;
          }

          f.x += f.vx + (windX + Math.sin(f.phase) * 1.15) * (0.45 + (Z_FAR - f.z) / 850);
          f.y += f.vy * modeMult + Math.cos(f.phase * 0.8) * 0.35;
          f.z += f.vz * (mode === 'blizzard' ? 2.85 : mode === 'festive' ? 1.25 : 0.72);

          f.vx *= 0.93;
          const targetVy = f.kind === 'bokeh' ? 2.1 : 1.45;
          f.vy += (targetVy - f.vy) * 0.025;
          f.vz += (-1.25 - f.vz) * 0.02;

          // Wrap inside 3D frustum
          const boundX = Math.max(1050, width * 1.3);
          const boundY = Math.max(760, height * 1.1);
          if (f.z < Z_NEAR) {
            f.z = Z_FAR;
            f.x = (Math.random() - 0.5) * boundX * 1.6;
            f.y = (Math.random() - 0.5) * boundY * 1.4;
          }
          if (f.y > boundY) {
            f.y = -boundY * 0.85;
            f.x = (Math.random() - 0.5) * boundX * 1.6;
          }
          if (f.x < -boundX) f.x = boundX;
          if (f.x > boundX) f.x = -boundX;
        }

        const scale = FOV / Math.max(40, f.z);
        let sx = halfW + (f.x - camX * (1 - f.z / Z_FAR)) * scale;
        let sy = halfH + (f.y - camY * (1 - f.z / Z_FAR)) * scale;

        // Interactive cursor/touch scatter + vortex deflection in screen space
        if (!prefersReducedMotion && p.active) {
          const dx = sx - p.x;
          const dy = sy - p.y;
          const distSq = dx * dx + dy * dy;
          const maxDist = p.pressing ? 230 : 155;
          if (distSq < maxDist * maxDist && distSq > 1) {
            const dist = Math.sqrt(distSq);
            const push = ((maxDist - dist) / maxDist) * (p.pressing ? 5.6 : 2.5);
            // Repel radially + inject cursor movement direction
            f.vx += ((dx / dist) * push + p.vx * 0.14) / Math.max(0.35, scale);
            f.vy += ((dy / dist) * push * 0.72 + p.vy * 0.12) / Math.max(0.35, scale);
            sx += (dx / dist) * push * 2.2;
            sy += (dy / dist) * push * 1.6;
          }
        }

        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

        const depthT = 1 - Math.max(0, Math.min(1, (f.z - Z_NEAR) / (Z_FAR - Z_NEAR)));
        const radius = f.size * scale * 0.86 * beatBoost;
        const alpha = Math.min(0.95, (0.14 + depthT * 0.78) * (mode === 'blizzard' ? 1.12 : 1) * (f.kind === 'bokeh' ? 0.56 : 1));

        if (mode === 'blizzard' && depthT > 0.32 && Math.abs(windX) > 2.2) {
          // Dramatic motion-blurred wind streak during polar blizzard
          const lenX = windX * scale * 2.4;
          const lenY = f.vy * modeMult * scale * 1.5;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - lenX, sy - lenY);
          ctx.strokeStyle = `rgba(241, 249, 255, ${alpha * 0.72})`;
          ctx.lineWidth = Math.max(0.9, radius * 0.42);
          ctx.lineCap = 'round';
          ctx.stroke();
        } else if (f.kind === 'bokeh' && radius > 3.2) {
          const r = radius * 1.9;
          const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
          grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          grad.addColorStop(0.45, `rgba(219, 234, 254, ${alpha * 0.48})`);
          grad.addColorStop(1, 'rgba(219, 234, 254, 0)');
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.fill();
        } else if (f.kind === 'crystal' && depthT > 0.42) {
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(f.rot);
          ctx.globalAlpha = alpha * 0.92;
          drawCrystal(0, 0, Math.max(3, radius * 1.25), '#F0F9FF', Math.max(0.9, radius * 0.16));
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.85, radius), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(248, 250, 252, ${alpha})`;
          ctx.fill();
        }
      }

      // 3. Stardust Cursor Trail
      const trails = trailsRef.current;
      for (let i = trails.length - 1; i >= 0; i--) {
        const tr = trails[i];
        tr.life += 1;
        if (tr.life >= tr.maxLife) {
          trails.splice(i, 1);
          continue;
        }
        tr.x += tr.vx;
        tr.y += tr.vy;
        const alpha = 1 - tr.life / tr.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        drawStar(tr.x, tr.y, tr.size * alpha + 1.1, tr.color);
        ctx.restore();
      }

      // 4. Celebratory Burst Particles
      const bursts = burstsRef.current;
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life += 1;
        if (b.life >= b.maxLife) {
          bursts.splice(i, 1);
          continue;
        }
        b.vx *= 0.985;
        b.vy += b.gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.rotation += b.vr;

        const alpha = Math.max(0, 1 - Math.pow(b.life / b.maxLife, 1.8));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation);

        if (b.shape === 'star') {
          drawStar(0, 0, b.size * 0.95, b.color);
        } else if (b.shape === 'crystal') {
          drawCrystal(0, 0, b.size * 0.72, b.color);
        } else if (b.shape === 'confetti') {
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.size * 0.65, -b.size * 0.28, b.size * 1.3, b.size * 0.56);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, b.size * 0.44, 0, Math.PI * 2);
          ctx.fillStyle = b.color;
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
});
