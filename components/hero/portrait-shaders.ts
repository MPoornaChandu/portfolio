export const vertexShader = /* glsl */ `
  attribute vec3 aScatter;
  attribute vec2 aSignal;
  attribute vec4 aColor;
  attribute vec2 aRipple;

  uniform vec2 uScale;
  uniform vec2 uPixels;
  uniform vec2 uLens;
  uniform vec3 uShocks[6];
  uniform int uShockCount;
  uniform float uScanY;
  uniform float uPointScale;
  uniform float uExposure;
  uniform float uTime;
  uniform float uAssembly;
  uniform float uDissolve;

  varying vec3 vColor;
  varying float vOpacity;

  const vec3 volt = vec3(200.0, 255.0, 61.0) / 255.0;

  void main() {
    float seed = aScatter.z;
    float brightness = pow(aSignal.x, 0.76);
    float assemble = smoothstep(0.0, 1.0, clamp((uAssembly - seed * 0.27) / 0.73, 0.0, 1.0));
    float scatter = smoothstep(0.0, 1.0, clamp((uDissolve - seed * 0.33) / 0.67, 0.0, 1.0));
    float settled = assemble * (1.0 - scatter);

    vec2 point = position.xy * (1.0 + sin(uTime * 1.45) * 0.007);
    point += vec2(sin(uTime * 0.92 + position.y * 19.0 + seed * 3.0),
                  cos(uTime * 1.16 + position.x * 20.0 + seed * 3.0)) * 0.003;
    vec2 cloud = aScatter.xy * vec2(0.53, 0.59) + vec2(-0.02, 0.04);
    point = mix(cloud, point, assemble);

    vec2 shockOffset = vec2(0.0);
    float lift = length(aRipple) * 0.23;
    float tint = 0.0;
    float flight = 0.0;
    for (int i = 0; i < 6; i++) {
      if (i >= uShockCount) break;
      vec3 shock = uShocks[i];
      vec2 radial = (position.xy - shock.xy) * uPixels;
      float distanceToShock = length(radial);
      float age = shock.z - 0.45 * distanceToShock / 260.0;
      if (distanceToShock > 260.0 || age <= 0.0 || age >= 0.95) continue;

      float outward = 1.0 - pow(1.0 - min(age / mix(0.20, 0.33, seed), 1.0), 2.7);
      float home = max(0.0, (age - 0.35) / 0.60);
      float travel = outward * pow(1.0 - home, 3.0);
      float jitter = aScatter.x * 0.49 + aScatter.y * 0.12 * sin(age * 5.5);
      float angle = atan(radial.y, radial.x + 0.0001) + jitter;
      shockOffset += vec2(cos(angle), sin(angle)) * mix(60.0, 160.0, seed) * travel;
      lift += aScatter.y * 21.0 * travel;
      flight = max(flight, travel);
      tint = max(tint, smoothstep(0.0, 0.038, age) * (1.0 - smoothstep(0.085, 0.36, age)));
    }
    shockOffset *= 160.0 / max(160.0, length(shockOffset));
    point += (aRipple + shockOffset) / uPixels * settled;

    vec2 drift = vec2(aScatter.x * 0.50 - 0.09, aScatter.y * 0.25 - 0.42);
    point += drift * scatter + vec2(sin(uTime * 1.7 + seed * 41.0), cos(uTime + seed * 22.0)) * 0.022 * scatter;

    float scanOffset = (point.y - uScanY) * uPixels.y;
    float scan = (1.0 - smoothstep(0.4, 1.55, abs(scanOffset))) * settled;
    float afterglow = smoothstep(-0.4, 1.0, scanOffset) * (1.0 - smoothstep(1.0, 9.0, scanOffset)) * settled;
    float depth = clamp(lift / uPixels.y, -0.08, 0.08) * settled;
    gl_Position = vec4(point * uScale, -depth, 1.0);
    gl_PointSize = mix(1.0, 3.16, brightness) * (0.82 + seed * 0.32) * uPointScale * (1.0 - 0.32 * scatter);
    gl_PointSize *= 1.0 + depth * 2.0 + scan * 0.28 + afterglow * 0.12;

    float gray = min(1.0, mix(0.29, 1.0, brightness) * uExposure);
    float lens = 1.0 - smoothstep(40.0, 55.0, length((point - uLens) * uPixels));
    vColor = mix(vec3(gray), aColor.rgb, lens * aColor.a * settled * (1.0 - flight));
    vColor = mix(vColor, volt, max(tint * settled * 0.83, scan * 0.96));
    vColor = min(vColor + vec3(afterglow * 0.27), 1.0);
    float shoulderFade = mix(0.06, 1.0, smoothstep(-0.50, -0.22, position.y));
    vOpacity = aSignal.y * mix(0.46, 0.98, brightness) * mix(0.33, 1.0, assemble);
    vOpacity *= mix(shoulderFade, 1.0, (1.0 - assemble) + assemble * scatter) * (1.0 - smoothstep(0.35, 1.0, scatter));
    vOpacity = mix(vOpacity, aSignal.y, max(scan * 0.92, afterglow * 0.22));
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vOpacity;

  void main() {
    float radius = length(gl_PointCoord - 0.5);
    if (radius > 0.5) discard;
    float opacity = vOpacity * (1.0 - smoothstep(0.18, 0.5, radius));
    gl_FragColor = vec4(vColor, opacity);
  }
`;
