import { BufferAttribute, MathUtils } from "three";

export function stepRipple(
  positions: Float32Array,
  seeds: Float32Array,
  attribute: BufferAttribute,
  velocities: Float32Array,
  x: number,
  y: number,
  pixelsX: number,
  pixelsY: number,
  dt: number,
) {
  const offsets = attribute.array as Float32Array;
  const frequency = 11;
  const decay = Math.exp(-frequency * dt);
  let first = offsets.length;
  let last = -1;
  let moving = false;

  for (let i = 0, at = 0; i < positions.length; i += 3, at += 2) {
    const dx = (positions[i] - x) * pixelsX;
    const dy = (positions[i + 1] - y) * pixelsY;
    const radius = 66 + 8 * seeds[i + 2];
    const distanceSquared = dx * dx + dy * dy;
    const inRipple = distanceSquared < radius * radius;
    const oldX = offsets[at];
    const oldY = offsets[at + 1];
    if (!inRipple && !(oldX || oldY || velocities[at] || velocities[at + 1])) continue;

    let targetX = 0;
    let targetY = 0;
    if (inRipple) {
      moving = true;
      const distance = Math.sqrt(distanceSquared);
      const force = (1 - MathUtils.smoothstep(distance, 0, radius)) * (11.5 + 2.5 * seeds[i + 2]);
      targetX = dx * force / Math.max(4, distance);
      targetY = dy * force / Math.max(4, distance);
    }

    // Analytic solution of a critically damped spring with a radial target.
    const relativeX = oldX - targetX;
    const relativeY = oldY - targetY;
    const slopeX = velocities[at] + frequency * relativeX;
    const slopeY = velocities[at + 1] + frequency * relativeY;
    let nextX = targetX + (relativeX + slopeX * dt) * decay;
    let nextY = targetY + (relativeY + slopeY * dt) * decay;
    let speedX = (velocities[at] - frequency * slopeX * dt) * decay;
    let speedY = (velocities[at + 1] - frequency * slopeY * dt) * decay;

    if (Math.abs(nextX - targetX) + Math.abs(nextY - targetY) < 0.02 && Math.abs(speedX) + Math.abs(speedY) < 0.18) {
      nextX = targetX;
      nextY = targetY;
      speedX = 0;
      speedY = 0;
    } else {
      moving = true;
    }

    if (Math.abs(nextX - oldX) + Math.abs(nextY - oldY) > 0.0001 || (!inRipple && (oldX || oldY))) {
      offsets[at] = nextX;
      offsets[at + 1] = nextY;
      first = Math.min(first, at);
      last = at;
    }
    velocities[at] = speedX;
    velocities[at + 1] = speedY;
  }

  if (last >= 0) {
    attribute.addUpdateRange(first, last + 2 - first);
    attribute.needsUpdate = true;
  }
  return moving;
}
