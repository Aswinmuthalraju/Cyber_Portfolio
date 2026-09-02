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
  /*
   * Reject on a threshold, not on zero.
   *
   * 'env' is squared below and then multiplies a density in [0,1], so a fragment arriving here
   * with env = 0.02 can contribute at most 0.0004 alpha — under a tenth of one 8-bit step, i.e.
   * literally nothing, and the dither below would swamp it anyway. Testing 'env <= 0.0' only
   * skipped the corners (~29% of the quad); this also skips the dead rim inside the circle, for
   * ~43%, and the fbm below is by far the most expensive thing in the frame. Measured as a ~20%
   * cut to the nebula's cost with no visible difference in a rendered frame.
   */
  if (env < 0.02) discard;
  env *= env;

  float t = uTime * uDriftSpeed;
  vec2 p = centered * uNoiseScale + uSeed;

  // SINGLE-stage domain warp (Quilez's pattern): sample a vector field of noise, then use it to
  // bend the coordinates fed to the final noise. This is what makes the cloud read as smudged
  // and stretched rather than the soft round blob a plain fbm gives, and it buys apparent detail
  // far more cheaply than adding octaves would.
  //
  // It was briefly two-stage (warping the warp). That is THREE fbm evaluations per pixel more —
  // five in total, and with three planes per cloud and five clouds overlapping the viewport it
  // is the dominant cost in the whole frame, measured at ~20fps against ~38 for this version.
  // It also bought almost nothing here, because the warp amplitude has to stay low regardless:
  // turned up, the field folds back on itself and stops reading as gas at all, becoming marbled
  // oil-slick swirls with no calm sky between the clouds. Gas wants broad, slow bends, and one
  // stage of those is enough.
  vec2 q = vec2(
    fbm(p + vec2(0.0, 1.0) * t),
    fbm(p + vec2(5.2, 1.3) - vec2(0.7, 0.4) * t)
  );
  float density = fbm(p + 1.6 * q + vec2(1.7, 9.2));

  // Remap so the thin end lands on exactly 0. The old version added a constant 0.15 floor to
  // alpha, which filled the whole envelope with flat colour — that floor, stretched across a
  // plane many times the size of the screen, is precisely why the background read as one plain
  // blue wash with contour lines rather than as clouds.
  //
  // The low end is set high on purpose: it keeps most of the field at exactly zero, so there is
  // real empty sky between the clouds and the stars behind them stay visible. A cloud that
  // covers everything is as flat, in the end, as no cloud at all.
  density = smoothstep(-0.12, 0.82, density);

  // Gas falls off gradually rather than filling to an edge. Raising density to a power past 1
  // pushes the mid-tones down while leaving the peaks intact, softening the falloff.
  //
  // This exponent is the "how thin is the nebula" knob, and it is a strong one: it acts on the
  // whole mid-range at once. 1.6 left the clouds reading as thin wisps with a lot of sky showing
  // through even at generous opacity; 1.25 overshot the other way and the frame read as crowded,
  // every cloud touching its neighbours with no sky between them. 1.4 gives the body substance
  // while keeping the field legible as separate clouds. Raising opacity cannot substitute for
  // this — that scales the peaks along with everything else and blows the cores out before the
  // mid-tones fill in.
  float body = pow(density, 1.4) * env;

  float core = body * body * body;

  // No ridge/vein term. An earlier pass added one (a ridged function of the warp field) to
  // concentrate the vivid colour — but a ridged function's whole character is that it draws a
  // crisp line along its zero set, so what it actually produced was bright curls contouring the
  // whole cloud: an oil-slick marbling effect, and the "lines" artifact this pass exists to
  // remove wearing a nicer coat. Density alone drives the colour.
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
