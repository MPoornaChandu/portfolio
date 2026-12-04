export const surfaceNoise = /* glsl */ `
  uniform float coreTime;
  uniform float coreProgress;

  float coreHash(vec3 p) {
    p = fract(p * 0.3183099 + 0.11);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float coreNoise(vec3 p) {
    vec3 cell = floor(p);
    vec3 f = fract(p);
    f = f * f * f * (f * (6.0 * f - 15.0) + 10.0);
    return mix(
      mix(mix(coreHash(cell), coreHash(cell + vec3(1, 0, 0)), f.x),
          mix(coreHash(cell + vec3(0, 1, 0)), coreHash(cell + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(coreHash(cell + vec3(0, 0, 1)), coreHash(cell + vec3(1, 0, 1)), f.x),
          mix(coreHash(cell + vec3(0, 1, 1)), coreHash(cell + vec3(1, 1, 1)), f.x), f.y), f.z);
  }

  vec3 coreSurface(vec3 unit) {
    vec3 domain = unit * 1.18 + vec3(coreProgress * 1.1, coreTime * 0.07, coreProgress * -0.8);
    float noise = mix(coreNoise(domain), coreNoise(domain * 1.75), 0.08);
    return unit * (1.0 + (noise - 0.5) * (0.09 + coreProgress * 0.27));
  }
`;

export const surfaceRim = /* glsl */ `
  float coreFacing = max(dot(normal, normalize(vViewPosition)), 0.0);
  float coreFresnel = pow(1.0 - coreFacing, 3.7);
  outgoingLight += vec3(0.578, 1.0, 0.047) * coreFresnel * 0.12;
  #include <opaque_fragment>
`;

export const surfaceNormals = /* glsl */ `
  #include <beginnormal_vertex>
  vec3 coreUnit = normalize(position);
  vec3 axis = abs(coreUnit.y) > 0.96 ? vec3(1, 0, 0) : vec3(0, 1, 0);
  vec3 track = normalize(cross(axis, coreUnit));
  vec3 side = cross(coreUnit, track);
  vec3 corePosition = coreSurface(coreUnit);
  objectNormal = normalize(cross(
    coreSurface(normalize(coreUnit + 0.016 * track)) - corePosition,
    coreSurface(normalize(coreUnit + 0.016 * side)) - corePosition
  ));
`;

export const nodeVertexShader = /* glsl */ `
  uniform float nodeSize;
  void main() {
    vec4 point = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * point;
    gl_PointSize = nodeSize * (5.85 / -point.z);
  }
`;

export const nodeFragmentShader = /* glsl */ `
  void main() {
    float radius = length(gl_PointCoord - 0.5);
    float halo = 1.0 - smoothstep(0.04, 0.5, radius);
    float center = 1.0 - smoothstep(0.07, 0.23, radius);
    vec3 volt = vec3(200.0, 255.0, 61.0) / 255.0;
    gl_FragColor = vec4(mix(volt, vec3(1.0), center * 0.6), halo * 0.33 + center * 0.57);
  }
`;
