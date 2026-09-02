import noiseCommon from './common.glsl.ts'

export default /* glsl */ `
${noiseCommon}

uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;
uniform float uSeed;
uniform float uNoiseScale;
uniform float uDriftSpeed;

varying vec2 vUv;

void main() {
  vec2 centered = vUv - 0.5;
  float radial = length(centered) * 2.0;

  // Envelope that reaches exactly zero inside the quad, so the plane's own rectangle can never
  // show. Squaring it after the discard test gives a long, gentle shoulder instead of the
  // straight ramp a bare smoothstep produces — a straight ramp terminates in a faint but
  // perfectly circular edge, which is one of the ring artifacts this used to draw.
  float env = 1.0 - smoothstep(0.05, 0.95, radial);
  if (env <= 0.0) discard; // ~29% of the quad (corners + rim): skip the fbm entirely
  env *= env;

  float t = uTime * uDriftSpeed;
  vec2 p = centered * uNoiseScale + uSeed;

  // Two-stage domain warp (Quilez's pattern). This is what makes the cloud read as smudged and
  // stretched instead of the soft round blob a plain fbm gives: the first field bends the
  // sample grid in broad sweeps, the second bends that result again. It also buys apparent
  // detail far more cheaply than adding octaves would.
  //
  // The warp amplitudes are deliberately low. Turned up (2.4 / 3.1 was the first attempt) the
  // field folds back on itself repeatedly and stops reading as gas at all — it turns into
  // marbled oil-slick swirls, high-frequency everywhere, with no calm sky left between the
  // clouds. Gas wants broad, slow bends.
  vec2 q = vec2(
    fbm(p + vec2(0.0, 1.0) * t),
    fbm(p + vec2(5.2, 1.3) - vec2(0.7, 0.4) * t)
  );
  vec2 r = vec2(
    fbm(p + 0.8 * q + vec2(1.7, 9.2) + vec2(0.35, 0.0) * t),
    fbm(p + 0.8 * q + vec2(8.3, 2.8) - vec2(0.0, 0.28) * t)
  );
  float density = fbm(p + 1.0 * r);

  // Remap so the thin end lands on exactly 0. The old version added a constant 0.15 floor to
  // alpha, which filled the whole envelope with flat colour — that floor, stretched across a
  // plane many times the size of the screen, is precisely why the background read as one plain
  // blue wash with contour lines rather than as clouds.
  //
  // The low end is set high on purpose: it keeps most of the field at exactly zero, so there is
  // real empty sky between the clouds and the stars behind them stay visible. A cloud that
  // covers everything is as flat, in the end, as no cloud at all.
  density = smoothstep(-0.05, 0.88, density);

  // Gas falls off gradually rather than filling to an edge. Raising density to a power past 1
  // pushes the mid-tones down while leaving the peaks intact, softening the falloff.
  float body = pow(density, 1.6) * env;

  float core = body * body * body;

  // No ridge/vein term. An earlier pass added one (a ridged 1 - abs(r.x - r.y) fed into the
  // colour mix) to concentrate the vivid colour — but a ridged function's whole character is
  // that it draws a crisp line along its zero set, so what it actually produced was bright
  // curls contouring the whole cloud: an oil-slick marbling effect, and the "lines" artifact
  // this pass exists to remove wearing a nicer coat. Density alone drives the colour.
  vec3 col = mix(uColorA, uColorB, smoothstep(0.02, 0.55, body));
  // The upper bound is past 1.0 deliberately, so the mix never actually arrives at uColorC.
  // Letting it land flat on the accent gives the densest region a uniform plateau, and a plateau
  // with a soft edge around it reads as poured liquid or melted plastic rather than as gas.
  col = mix(col, uColorC, smoothstep(0.35, 1.25, body));
  col += uColorC * core * 0.45; // pushed past 1.0 on purpose — this is what Bloom picks up

  float alpha = body * uOpacity;

  float dither = ditherLSB(gl_FragCoord.xy, uSeed);
  alpha += dither;
  col += dither;

  if (alpha <= 0.0) discard;
  gl_FragColor = vec4(col, alpha);
}
`
