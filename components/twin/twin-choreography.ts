import gsap from "gsap";
import type { ClipName, Frame, Manifest } from "./twin-media";

export type Placement = { x: number; y: number; scale: number };
export const contactTime = 34 / 60;
const liftEase = gsap.parseEase("power2.inOut");
const launchEase = gsap.parseEase("power2.in");
const brakeEase = gsap.parseEase("power2.out");
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const lerp = (from: number, to: number, mix: number) => from + (to - from) * mix;

export function createChoreography(data: Manifest, button: DOMRect, width: number, height: number, compact: boolean) {
  const [cropX, cropY, cropSize] = data.helmetCrop;
  const idleScale = button.width / cropSize;
  const suitScale = Math.min(compact ? 180 : 250, height * .48, width * .72) / data.standingHeight;
  const baseline = Math.min(height - 14, button.bottom + 2);
  const [helmetX, helmetY] = data.clips.assembly.frames[0].helmet;
  const idleHeadX = button.left + (helmetX - cropX) * idleScale;
  const idleHeadY = button.top + (helmetY - cropY) * idleScale;
  const still: Placement = {
    x: Math.max(8, idleHeadX - Math.min(width * .11, 54) - data.clips.retraction.frames[0].helmet[0] * suitScale),
    y: baseline - data.standingBottom * suitScale,
    scale: suitScale,
  };
  const launchShift = Math.min(still.x - 3, width * (compact ? .45 : .4), 510);
  const launchTop = -(data.clips.takeoff.lastBottom * suitScale) - 18;
  const returnTop = -(data.clips.landing.frames[0].bottom * suitScale) - 55;
  const returnShift = Math.min(still.x - 6, width * .31, 390);

  return {
    baseline,
    place(name: ClipName, seconds: number, frame: Frame): Placement {
      if (name === "takeoff") {
        // Preserve the compression and first lift in the render before accelerating the layer itself.
        const travel = clamp((seconds - .43) / (data.clips.takeoff.duration - .43));
        return { x: still.x - launchShift * Math.sin(travel * Math.PI / 2),
          y: lerp(still.y, launchTop, launchEase(travel)), scale: suitScale };
      }
      if (name === "landing") {
        const travel = clamp(seconds / contactTime);
        return { x: still.x - returnShift * (1 - brakeEase(travel)),
          y: lerp(returnTop, still.y, brakeEase(travel)), scale: suitScale };
      }
      const retract = name === "retraction";
      const scaleMix = liftEase(clamp(retract ? (seconds - .25) / .25 : seconds / .25));
      const movement = liftEase(clamp(retract ? (seconds - .17) / .33 : seconds / .48));
      const idleWeight = retract ? movement : 1 - movement;
      const scale = retract ? lerp(suitScale, idleScale, scaleMix) : lerp(idleScale, suitScale, scaleMix);
      const edgeLift = retract ? 0 : 5 * idleWeight;
      const anchoredX = idleHeadX - frame.helmet[0] * scale;
      const anchoredY = idleHeadY - frame.helmet[1] * scale - edgeLift;
      const x = lerp(still.x, anchoredX, idleWeight);
      const y = Math.min(lerp(still.y, anchoredY, idleWeight), baseline - frame.bottom * scale);
      return { x, y, scale };
    },
  };
}
