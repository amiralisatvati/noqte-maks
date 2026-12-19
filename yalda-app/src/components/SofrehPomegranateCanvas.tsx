import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { playYaldaSound } from '../utils/yaldaHelpers';

export interface PomegranateCanvasHandle {
  burstAt: (xPct: number, yPct: number, count?: number) => void;
  clear: () => void;
}

interface RubyAril {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number; // height above tablecloth for realistic bounce
  vz: number;
  radius: number;
  angle: number;
  spin: number;
  alpha: number;
  age: number;
  maxAge: number;
  hueShift: number;
  bounces: number;
  sparklePhase: number;
}

interface SparkMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  gold: boolean;
}

interface Props {
  soundEnabled: boolean;
}

/**
 * High-DPI 60fps Canvas overlay for the Yalda Sofreh tabletop.
 * Renders glossy, translucent jewel-like ruby pomegranate arils with realistic
 * bounce height, drop shadows, specular glints, and cascading sound pops.
 */
export const SofrehPomegranateCanvas = forwardRef<PomegranateCanvasHandle, Props>(
  function SofrehPomegranateCanvas({ soundEnabled }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const arilsRef = useRef<RubyAril[]>([]);
    const sparksRef = useRef<SparkMote[]>([]);
    const rafRef = useRef<number | null>(null);
    const sizeRef = useRef<{ w: number; h: number }>({ w: 800, h: 500 });
    const soundRef = useRef(soundEnabled);

    useEffect(() => {
      soundRef.current = soundEnabled;
    }, [soundEnabled]);

    const startLoop = () => {
      if (rafRef.current !== null) return;
      let lastTime = performance.now();

      const step = (now: number) => {
        const dt = Math.min(0.035, Math.max(0.008, (now - lastTime) / 1000));
        lastTime = now;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const { w, h } = sizeRef.current;

        if (canvas && ctx) {
          ctx.clearRect(0, 0, w, h);

          // Update & render delicate crack/juice sparkles
          const sparks = sparksRef.current;
          for (let i = sparks.length - 1; i >= 0; i--) {
            const sp = sparks[i];
            sp.life += dt;
            if (sp.life >= sp.maxLife) {
              sparks.splice(i, 1);
              continue;
            }
            sp.x += sp.vx * dt;
            sp.y += sp.vy * dt;
            sp.vx *= 0.94;
            sp.vy *= 0.94;
            const ratio = 1 - sp.life / sp.maxLife;
            ctx.beginPath();
            ctx.fillStyle = sp.gold
              ? `rgba(246, 214, 138, ${ratio * 0.9})`
              : `rgba(255, 112, 138, ${ratio * 0.85})`;
            ctx.arc(sp.x, sp.y, sp.size * ratio, 0, Math.PI * 2);
            ctx.fill();
          }

          // Update & render glossy ruby pomegranate arils
          const arils = arilsRef.current;
          const gravity = 460;
          for (let i = arils.length - 1; i >= 0; i--) {
            const a = arils[i];
            a.age += dt;
            if (a.age >= a.maxAge) {
              arils.splice(i, 1);
              continue;
            }

            // 2.5D tabletop bounce physics
            if (a.z > 0 || a.vz > 0) {
              a.vz -= gravity * dt;
              a.z += a.vz * dt;
              if (a.z <= 0) {
                a.z = 0;
                if (Math.abs(a.vz) > 42 && a.bounces < 2) {
                  a.vz = Math.abs(a.vz) * (0.42 + Math.random() * 0.14);
                  a.vx *= 0.72;
                  a.vy *= 0.72;
                  a.spin *= 0.65;
                  a.bounces += 1;
                  if (a.bounces === 1 && Math.random() < 0.18) {
                    playYaldaSound('seedPop', soundRef.current);
                  }
                } else {
                  a.vz = 0;
                }
              }
            } else {
              // Resting friction on Termeh fabric
              a.vx *= Math.pow(0.08, dt);
              a.vy *= Math.pow(0.08, dt);
              a.spin *= Math.pow(0.12, dt);
            }

            a.x += a.vx * dt;
            a.y += a.vy * dt;
            a.angle += a.spin * dt;

            // Gentle bounce off tabletop inner edges
            const margin = a.radius + 4;
            if (a.x < margin) {
              a.x = margin;
              a.vx = Math.abs(a.vx) * 0.55;
            } else if (a.x > w - margin) {
              a.x = w - margin;
              a.vx = -Math.abs(a.vx) * 0.55;
            }
            if (a.y < margin) {
              a.y = margin;
              a.vy = Math.abs(a.vy) * 0.55;
            } else if (a.y > h - margin) {
              a.y = h - margin;
              a.vy = -Math.abs(a.vy) * 0.55;
            }

            // Smooth fade-out near end of life
            const fadeWindow = 1.6;
            const remaining = a.maxAge - a.age;
            a.alpha = remaining < fadeWindow ? Math.max(0, remaining / fadeWindow) : 1;

            const scale = 1 + Math.min(0.45, a.z / 95);
            const rx = a.radius * scale;
            const ry = a.radius * 1.18 * scale;
            const drawY = a.y - a.z * 0.72;

            ctx.save();
            ctx.globalAlpha = a.alpha;

            // Soft contact shadow on the Termeh cloth (separates as seed lifts into air)
            ctx.beginPath();
            ctx.fillStyle = `rgba(10, 4, 8, ${0.42 * Math.max(0.25, 1 - a.z / 90)})`;
            ctx.ellipse(a.x, a.y + 3, rx * (0.95 + a.z * 0.004), rx * 0.62, a.angle, 0, Math.PI * 2);
            ctx.fill();

            // Aril jewel body
            ctx.translate(a.x, drawY);
            ctx.rotate(a.angle);

            ctx.beginPath();
            ctx.moveTo(0, -ry);
            ctx.bezierCurveTo(rx * 1.18, -ry * 0.55, rx * 1.1, ry * 0.7, 0, ry);
            ctx.bezierCurveTo(-rx * 1.1, ry * 0.7, -rx * 1.18, -ry * 0.55, 0, -ry);
            ctx.closePath();

            const grad = ctx.createRadialGradient(-rx * 0.28, -ry * 0.3, rx * 0.12, 0, 0, ry * 1.15);
            grad.addColorStop(0, a.hueShift > 0 ? '#FF6B85' : '#FF4E6B');
            grad.addColorStop(0.42, '#C81938');
            grad.addColorStop(0.82, '#7D0B21');
            grad.addColorStop(1, '#440412');
            ctx.fillStyle = grad;
            ctx.fill();

            // Soft inner translucent pale seed kernel
            ctx.beginPath();
            ctx.ellipse(0, ry * 0.1, rx * 0.28, ry * 0.36, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 224, 212, 0.34)';
            ctx.fill();

            // Glossy specular catchlight
            const twinkle = 0.78 + 0.22 * Math.sin(now * 0.006 + a.sparklePhase);
            ctx.beginPath();
            ctx.ellipse(-rx * 0.34, -ry * 0.34, rx * 0.24, ry * 0.16, -0.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 245, 242, ${0.78 * twinkle})`;
            ctx.fill();

            ctx.restore();
          }
        }

        if (arilsRef.current.length > 0 || sparksRef.current.length > 0) {
          rafRef.current = window.requestAnimationFrame(step);
        } else {
          rafRef.current = null;
        }
      };

      rafRef.current = window.requestAnimationFrame(step);
    };

    useEffect(() => {
      const resize = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(240, rect.width || 800);
        const h = Math.max(150, rect.height || 500);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        sizeRef.current = { w, h };
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        const ctx = canvas.getContext('2d');
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize, { passive: true });
      return () => {
        window.removeEventListener('resize', resize);
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }, []);

    useImperativeHandle(ref, () => ({
      burstAt(xPct: number, yPct: number, count = 30) {
        if (typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const { w, h } = sizeRef.current;
        const ox = (xPct / 100) * w;
        const oy = (yPct / 100) * h;
        const cap = 110;

        // Keep total particles capped for buttery 60fps on mobile
        if (arilsRef.current.length > cap - count) {
          arilsRef.current.splice(0, arilsRef.current.length - (cap - count));
        }

        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
          const speed = 55 + Math.random() * 165;
          arilsRef.current.push({
            x: ox + (Math.random() - 0.5) * 14,
            y: oy + (Math.random() - 0.5) * 10,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            z: 8 + Math.random() * 16,
            vz: 115 + Math.random() * 145,
            radius: 4.2 + Math.random() * 3.4,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 9,
            alpha: 1,
            age: 0,
            maxAge: 4.8 + Math.random() * 2.8,
            hueShift: Math.random() - 0.5,
            bounces: 0,
            sparklePhase: Math.random() * Math.PI * 2,
          });
        }

        for (let j = 0; j < 20; j++) {
          const angle = Math.random() * Math.PI * 2;
          const spd = 40 + Math.random() * 180;
          sparksRef.current.push({
            x: ox,
            y: oy,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd,
            size: 1.8 + Math.random() * 2.8,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.45,
            gold: j % 3 === 0,
          });
        }

        startLoop();
      },
      clear() {
        arilsRef.current = [];
        sparksRef.current = [];
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
        }
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none z-[25]"
      />
    );
  }
);
