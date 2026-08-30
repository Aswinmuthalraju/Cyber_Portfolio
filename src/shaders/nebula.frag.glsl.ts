export default /* glsl */ `
// Overridable via material.defines — medium tier compiles with 4 octaves to cut fragment cost
// (fbm runs 3x per pixel per plane, so octaves dominate the shader's ALU budget).
#ifndef FBM_OCTAVES
#define FBM_OCTAVES 5
#endif

uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;
uniform float uSeed;

varying vec2 vUv;

vec3 permute3(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float simplexNoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute3(permute3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int i = 0; i < FBM_OCTAVES; i++) {
    sum += amp * simplexNoise(p * freq);
    freq *= 2.0;
    amp *= 0.55;
  }
  return sum;
}

void main() {
  vec2 centered = vUv - 0.5;
  float radial = length(centered) * 2.0;

  vec2 drift = vec2(uTime * 0.005, uTime * 0.0035);
  vec2 p = centered * 3.0 + uSeed * 17.0;

  float n1 = fbm(p + drift);
  float n2 = fbm(p * 1.8 - drift * 1.4 + 4.2);
  float density = fbm(p * 0.6 + n1 * 0.6 + n2 * 0.4);

  // Fully transparent by radial=0.85 — well inside the quad's geometric bounds (radial=1 at the
  // edge midpoints, ~1.41 at corners). The old 1.05 lower bound left a thin non-zero-alpha
  // margin right at the plane boundary, visible as a straight seam under additive blending.
  float mask = smoothstep(0.85, 0.1, radial);
  mask *= smoothstep(-0.65, 0.35, density);

  float mixA = smoothstep(-0.6, 0.6, n1);
  vec3 col = mix(uColorA, uColorB, mixA);
  float mixB = smoothstep(0.0, 0.8, n2);
  col = mix(col, uColorC, mixB * 0.5);

  float alpha = clamp(density * 0.6 + 0.15, 0.0, 1.0) * mask * uOpacity;

  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`
