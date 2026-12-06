import type { Point } from "./twin-media";

type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number };

export function createTwinSparks(canvas: HTMLCanvasElement, compact: boolean) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const width = window.innerWidth;
  const height = window.innerHeight;
  const resolution = Math.min(devicePixelRatio, 1.25, Math.sqrt(1_350_000 / (width * height)));
  canvas.width = Math.round(width * resolution);
  canvas.height = Math.round(height * resolution);
  context.setTransform(resolution, 0, 0, resolution, 0, 0);
  const pool: Spark[] = [];
  const limit = compact ? 56 : 110;
  let frame = 0;
  let previous = 0;
  let lastEmission = 0;
  let pulse = { x: 0, y: 0, lifetime: 0 };

  function draw(now: number) {
    if (!context) return;
    const elapsed = previous ? Math.min((now - previous) / 1000, .05) : .016;
    previous = now;
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "lighter";
    for (let i = pool.length - 1; i >= 0; i--) {
      const spark = pool[i];
      spark.age += elapsed;
      if (spark.age >= spark.life) { pool.splice(i, 1); continue; }
      spark.x += spark.vx * elapsed;
      spark.y += spark.vy * elapsed;
      spark.vy += 70 * elapsed;
      context.globalAlpha = .8 * (1 - spark.age / spark.life) ** 2;
      context.lineWidth = 1;
      context.strokeStyle = "#82d6ff";
      context.beginPath();
      context.moveTo(spark.x, spark.y);
      context.lineTo(spark.x - spark.vx * .015, spark.y - spark.vy * .027);
      context.stroke();
    }
    if (pulse.lifetime > 0) {
      pulse.lifetime -= elapsed;
      const radius = 9 + 35 * (1 - pulse.lifetime / .32);
      const glow = context.createRadialGradient(pulse.x, pulse.y, 0, pulse.x, pulse.y, radius);
      glow.addColorStop(0, "#ccf4ff80");
      glow.addColorStop(1, "#308eff00");
      context.globalAlpha = Math.max(0, pulse.lifetime / .32);
      context.fillStyle = glow;
      context.fillRect(pulse.x - radius, pulse.y - radius, 2 * radius, 2 * radius);
    }
    frame = pool.length || pulse.lifetime > 0 ? requestAnimationFrame(draw) : 0;
    if (!frame) previous = 0;
  }

  function add(x: number, y: number, vx: number, vy: number, life: number) {
    if (pool.length >= limit || y < -40 || y > height + 6) return;
    pool.push({ x, y, vx, vy, life, age: 0 });
    if (!frame) frame = requestAnimationFrame(draw);
  }

  return {
    emit(points: (Point | null)[], x: number, y: number, scale: number, time: number) {
      if (time - lastEmission < .032) return;
      lastEmission = time;
      points.forEach((point, index) => {
        if (!point) return;
        add(x + point[0] * scale, y + point[1] * scale, (Math.random() - .5) * 52 + (index % 2 ? 14 : -14),
          (index < 2 ? 32 : 77) + Math.random() * 53, .16 + Math.random() * .15);
      });
    },
    burst(x: number, y: number, ground = false) {
      pulse = { x, y, lifetime: .32 };
      if (!frame) frame = requestAnimationFrame(draw);
      if (ground) for (let i = 0; i < 12; i++) add(x, y, (Math.random() - .5) * 220, -24 - Math.random() * 54, .16 + Math.random() * .17);
    },
    dispose() {
      cancelAnimationFrame(frame);
      canvas.width = canvas.height = 1;
      pool.length = 0;
    },
  };
}
