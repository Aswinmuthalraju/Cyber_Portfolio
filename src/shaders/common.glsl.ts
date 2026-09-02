/**
 * Shared GLSL prelude for the sky shaders (nebula clouds, Milky Way band).
 *
 * Both used to carry their own private noise: the nebula a full simplex implementation, the
 * band a cheap bilinear value-noise whose grid was visible as soft square cells once the
 * clouds around it got any real structure. One simplex source for both keeps them consistent
 * and lets a fix land in one place.
 *
 * `FBM_OCTAVES` is a compile-time define rather than a uniform because WebGL1 requires a
 * constant loop bound. Any material including this must therefore set it in `defines`, and a
 * change to it needs the mesh REMOUNTED (see the tier-keyed meshes in Nebula.tsx) — mutating
 * `material.defines` alone does not trigger a recompile.
 */
export default /* glsl */ `
#ifndef FBM_OCTAVES
#define FBM_OCTAVES 4
#endif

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

// Each octave is also rotated, not just scaled. Axis-aligned octave stacking leaves faint
// horizontal/vertical streaks where every octave's lattice lines up; an irrational-ish rotation
// per octave decorrelates them.
const mat2 FBM_ROT = mat2(0.8038, 0.5950, -0.5950, 0.8038);

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < FBM_OCTAVES; i++) {
    sum += amp * simplexNoise(p);
    p = FBM_ROT * p * 2.02;
    amp *= 0.52;
  }
  return sum;
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

/**
 * Sub-LSB dither, in [-0.5/255, 0.5/255].
 *
 * Very low-alpha additive gradients are the classic 8-bit banding case: the framebuffer can
 * only step alpha in 1/255ths, so a gradient that takes hundreds of pixels to climb one step
 * quantises into concentric contour rings — read as "lines" across the background. Adding
 * noise smaller than one step before quantisation converts those hard steps into grain.
 */
float ditherLSB(vec2 fragCoord, float seed) {
  return (hash12(fragCoord + seed) - 0.5) / 255.0;
}
`
