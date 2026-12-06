const tau = Math.PI * 2;

// Each track has its own radius, plane and angular velocity in radians per second.
const tracks = [
  { radius: 1.19, x: 0.93, y: -0.36, z: -0.52, speed: 0.26 },
  { radius: 1.36, x: -0.72, y: 0.66, z: 0.28, speed: -0.20 },
  { radius: 1.52, x: 1.12, y: 0.32, z: 0.76, speed: 0.15 },
  { radius: 1.70, x: -0.44, y: -0.34, z: -0.32, speed: -0.11 },
  { radius: 1.91, x: 0.20, y: 0.27, z: 0.18, speed: 0.08 },
] as const;

export function createCoreParticles(count: number) {
  const positions = new Float32Array(count * 3);
  const cloud = new Float32Array(count * 3);
  const details = new Float32Array(count * 4);
  const orbits = new Float32Array(count * 4);
  let index = 0;
  let seed = 59341;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function spherePoint(array: Float32Array, at: number, radius: number) {
    const y = random() * 2 - 1;
    const angle = random() * tau;
    const equator = Math.sqrt(1 - y * y) * radius;
    array[at] = Math.cos(angle) * equator;
    array[at + 1] = y * radius;
    array[at + 2] = Math.sin(angle) * equator;
  }

  function add(kind: number, size: number, light: number) {
    const i = index++;
    details.set([kind, random(), size, light], i * 4);
    spherePoint(cloud, i * 3, 0.8 + Math.sqrt(random()) * 1.58);
    return i;
  }

  const sphereCount = Math.floor(count * 0.48);
  for (let i = 0; i < sphereCount; i++) {
    const inner = i < sphereCount * 0.20;
    const radius = inner ? 0.04 + Math.sqrt(random()) * 0.30 : 0.39 + Math.sqrt(random()) * 0.42;
    const point = add(0, inner ? 0.72 + random() * 1.7 : 0.75 + random() * 1.60, inner ? 0.06 + random() * 0.24 : 0.14 + random() * 0.44);
    spherePoint(positions, point * 3, radius * 1.4);
  }

  const trackCount = Math.floor(count * 0.35 / tracks.length);
  tracks.forEach((track, ring) => {
    for (let i = 0; i < trackCount; i++) {
      const progress = (i + random()) / trackCount;
      const angle = progress * tau;
      const segment = (progress * (5 + ring) + ring * 0.23) % 1;
      const bright = segment < 0.58;
      const edge = ring === tracks.length - 1;
      const radius = track.radius + (random() - 0.5) * (edge ? 0.019 : 0.033);
      const light = (bright ? 0.33 + random() * 0.53 : 0.06 + random() * 0.13) * (edge ? 0.79 : 1);
      const point = add(1, 0.70 + random() * (bright ? 1.45 : 0.75), light);
      positions.set([radius, angle, (random() - 0.5) * 0.035], point * 3);
      orbits.set([track.x, track.y, track.z, track.speed], point * 4);
    }
  });

  const strokeCount = Math.floor(count * 0.075);
  const strokes = Array.from({ length: 45 }, (_, i) => ({
    track: tracks[i % tracks.length],
    phase: random() * tau,
    span: 0.019 + random() ** 2 * 0.32,
    offset: (random() < 0.5 ? -1 : 1) * (0.035 + random() * 0.055),
    height: (random() - 0.5) * 0.13,
    flicker: random(),
  }));

  for (let i = 0; i < strokeCount; i++) {
    const stroke = strokes[i % strokes.length];
    const { track } = stroke;
    const tail = (Math.floor(i / strokes.length) + random()) / Math.ceil(strokeCount / strokes.length);
    const point = add(2, 1.0 + random() * 1.6, (0.24 + tail * 0.67) * (0.62 + random() * 0.38));
    details[point * 4 + 1] = stroke.flicker;
    positions.set([track.radius + stroke.offset, stroke.phase + tail * stroke.span, stroke.height], point * 3);
    orbits.set([track.x, track.y, track.z, track.speed * 1.63], point * 4);
  }

  while (index < count - 2) {
    const point = add(3, 0.58 + random() ** 2 * 2.02, 0.06 + random() ** 2 * 0.53);
    spherePoint(positions, point * 3, 1.65 + random() ** 0.78 * 0.59);
  }

  add(4, 198, 0.32);
  add(4, 54, 0.62);
  return { positions, cloud, details, orbits };
}
