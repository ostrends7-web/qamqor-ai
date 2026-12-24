import { useEffect, useRef } from "react";

// Project a deformed spherical surface. A canvas keeps this usable without WebGL.
export default function Orb({
  level = 0,
  mode = 0,
  still = false,
}: {
  level?: number;
  mode?: number;
  still?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    power = useRef(level);
  power.current = level;
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    let id = 0,
      last = -100,
      visible = true,
      t = 0,
      energy = 0;
    const obs = new IntersectionObserver((e) => {
      visible = e[0].isIntersecting;
    });
    obs.observe(c);
    const colors = [
      "#57ffe0",
      "#41efec",
      "#49d6ff",
      "#5aa9ff",
      "#758aff",
      "#9968ff",
      "#bb83ff",
      "#dfabff",
    ];
    const draw = (now: number) => {
      id = requestAnimationFrame(draw);
      if (!visible || document.hidden || now - last < (still ? 250 : 36))
        return;
      last = now;
      if (!still) t = now / 2200;
      energy += (power.current - energy) * 0.3;
      const w = c.clientWidth,
        h = c.clientHeight,
        scale = Math.min(2, window.devicePixelRatio || 1);
      if (!w || !h) return;
      if (
        c.width !== Math.round(w * scale) ||
        c.height !== Math.round(h * scale)
      ) {
        c.width = w * scale;
        c.height = h * scale;
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w * 0.51, h * 0.5);
      const r = Math.min(h * 0.375, w * 0.35) * (1 + energy * 0.13);
      ctx.globalCompositeOperation = "lighter";
      const N = w < 440 ? 64 : 91,
        M = Math.round(N * 2.45);
      const paths = colors.map(() => [
        new Path2D(),
        new Path2D(),
        new Path2D(),
      ]);
      for (let i = 0; i < N; i++) {
        const u = (i + 0.5) / N,
          phi = u * Math.PI,
          s = Math.sin(phi),
          v = Math.cos(phi);
        for (let j = 0; j < M; j++) {
          const a = (j / M) * Math.PI * 2,
            theta = a + 0.42 * t;
          let x, y, z;
          if (mode === 1) {
            x = 3.8 * (j / M - 0.5);
            z = 1 - 2 * u;
            y =
              0.34 * z +
              (0.23 + energy * 0.42) * Math.sin(4 * x + t * 3 + u * 4) +
              0.12 * Math.sin(8 * x - 2 * t + u * 6);
          } else if (mode === 2) {
            const q = (j / M) ** 0.63 * 1.46,
              b = q * 4 + (i * Math.PI) / 3 + Math.sin(i * 185) * 0.17 + t;
            x = q * Math.cos(b);
            z = q * Math.sin(b);
            y = z * 0.55 + 0.1 * Math.sin(i * 780 + a * 3 + t * 2) - 0.3 * x;
          } else {
            const bend =
              0.26 * Math.sin(3 * theta + 2 * t + 5 * phi) * s +
              0.07 * Math.cos(5 * a - 3 * t) * s;
            const rad =
              1 +
              0.085 * Math.sin(4 * phi + t + theta * 3) * s +
              0.05 * Math.cos(theta * 2 + 3 * t) * s +
              energy * 0.09 * Math.sin(13 * phi + theta * 6 - t * 5);
            x = s * Math.cos(theta) * rad;
            z = s * Math.sin(theta) * rad;
            y = v * rad + bend;
            const yy = y * 0.97 + z * 0.24;
            z = z * 0.97 - y * 0.24;
            y = yy * 0.87 - 0.49 * x;
            x = x * 0.87 + 0.49 * yy;
          }
          const depth = 1 + 0.12 * z,
            xx = x * r * depth,
            yy = y * r * depth;
          const k = Math.min(
            7,
            Math.max(
              0,
              Math.floor(3.8 + 3.2 * x + 1.1 * y + 0.65 * Math.sin(a + t)),
            ),
          );
          const size = Math.max(0.55, r * 0.009) * (1.04 + 0.39 * z);
          paths[k][z < -0.15 ? 0 : z < 0.45 ? 1 : 2].rect(xx, yy, size, size);
        }
      }
      paths.forEach((rows, i) => {
        ctx.fillStyle = colors[i];
        rows.forEach((p, j) => {
          ctx.globalAlpha = [0.23, 0.62, 0.94][j];
          ctx.fill(p);
        });
      });
      ctx.restore();
    };
    draw(0);
    return () => {
      cancelAnimationFrame(id);
      obs.disconnect();
    };
  }, [mode, still]);
  return <canvas aria-hidden className="orb" ref={ref} />;
}
