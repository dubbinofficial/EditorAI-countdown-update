import { useEffect, useRef } from 'react';

interface ConfettiOverlayProps {
  active: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  drag: number;
  gravity: number;
  opacity: number;
  shape: 'rect' | 'circle';
}

const CONFETTI_COLORS = [
  '#FFFFFF',
  '#E5E5E5',
  '#FACC15',
  '#38BDF8',
  '#34D399',
  '#FB7185',
];

function createBurstParticles(
  originX: number,
  originY: number,
  count: number,
  angleCenterDeg: number,
  spreadDeg: number,
  minSpeed: number,
  maxSpeed: number,
): Particle[] {
  const particles: Particle[] = [];
  const centerRad = (angleCenterDeg * Math.PI) / 180;
  const spreadRad = (spreadDeg * Math.PI) / 180;

  for (let i = 0; i < count; i++) {
    const angle = centerRad + (Math.random() - 0.5) * spreadRad;
    const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
    const isCircle = Math.random() < 0.22;
    const size = 6 + Math.random() * 6;

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      width: size,
      height: isCircle ? size : size * (0.45 + Math.random() * 0.4),
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.16,
      tiltAngle: Math.random() * Math.PI * 2,
      tiltSpeed: 0.08 + Math.random() * 0.1,
      drag: 0.985 - Math.random() * 0.01,
      gravity: 0.26 + Math.random() * 0.14,
      opacity: 1,
      shape: isCircle ? 'circle' : 'rect',
    });
  }

  return particles;
}

export function ConfettiOverlay({ active }: ConfettiOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (!active || hasTriggeredRef.current) {
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      hasTriggeredRef.current = true;
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    let cancelled = false;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const updateCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    const particles: Particle[] = [
      ...createBurstParticles(width * 0.5, height * 0.58, 120, -90, 125, 7, 19),
    ];

    const secondBurstTimer = window.setTimeout(() => {
      if (cancelled) return;
      particles.push(
        ...createBurstParticles(width * 0.15, height * 0.72, 65, -62, 55, 10, 20),
        ...createBurstParticles(width * 0.85, height * 0.72, 65, -118, 55, 10, 20),
      );
    }, 260);

    let rafId: number | undefined;
    let lastTime = performance.now();

    const animate = (now: number) => {
      if (cancelled) {
        return;
      }

      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const dragFactor = Math.pow(p.drag, dt);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotationSpeed * dt;
        p.tiltAngle += p.tiltSpeed * dt;

        if (p.y > height * 0.8) {
          p.opacity = Math.max(0, p.opacity - 0.02 * dt);
        }

        if (p.y > height + 40 || p.opacity <= 0.01) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.cos(p.tiltAngle));
        ctx.fillStyle = p.color;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.width * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.width * 0.5, -p.height * 0.5, p.width, p.height);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        hasTriggeredRef.current = true;
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      window.removeEventListener('resize', updateCanvasSize);
      window.clearTimeout(secondBurstTimer);
      if (rafId !== undefined) {
        window.cancelAnimationFrame(rafId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [active]);

  if (!active) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}
