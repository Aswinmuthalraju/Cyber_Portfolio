import noiseCommon from './common.glsl.ts'

/**
 * The deep-sky wash: the layer that guarantees no part of the frame is ever bare black.
 *
 * Everything else in the sky is placed in WORLD space — the eight nebula clouds, the Milky Way
 * band, the star shells — and world placement is exactly why the corners kept going empty. A
 * cloud sits at a fixed world point at a fixed depth; the slice of it the camera sees depends on
 * the camera's yaw (which swings per section), its fov, and the viewport's aspect ratio. Widen
 * the window and the gaps between clouds widen with it, so a layout combed to cover a 16:10
 * laptop opens a black wedge at the left of a 21:9 monitor, and a different one on a phone.
 * Adding more clouds only moves the problem to the next aspect ratio.
 *
 * This shader takes the opposite approach: it is drawn on a quad locked to the camera and scaled
 * to exactly fill the frustum (see DeepSky.tsx), so `vUv` IS the viewport, corner to corner, on
 * every screen. Coverage is therefore a property of the shader rather than of a layout that has
 * to be re-tuned per device — the blob at uv (0.06, 0.82) is 6% across and 82% up the frame,
 * whatever the frame happens to be.
 *
 * It is deliberately quiet: broad, low-alpha colour that lifts the black and gives the world
 * clouds something to sit against. The structure and the vivid cores still come from the world
 * layer in front of it.
 */
export default /* glsl */ `
${noiseCommon}

uniform float uTime;
uniform float uOpacity;
uniform float uAspect;
uniform float uScroll;

varying vec2 vUv;

/**
 * One soft lobe of the wash.
 *
 * 'c' is in frame coordinates (0..1 across the viewport in both axes) so a lobe cannot drift off
 * a wide screen. The distance is only PARTLY aspect-corrected — fully correcting it would make
 * every lobe a circle and reopen horizontal gaps on wide screens, while not correcting it at all
 * stretches them into obvious horizontal bars. Half correction lets each lobe elongate with the
 * frame, which is what distant gas does anyway.
 */
float lobe(vec2 p, vec2 c, float r) {
  vec2 d = p - c;
  d.x *= mix(1.0, uAspect, 0.5);
  float dist = length(d) / r;
  // squared smoothstep: a long, gentle shoulder with no visible terminating edge.
  float f = 1.0 - smoothstep(0.0, 1.0, dist);
  return f * f;
}

void main() {
  vec2 uv = vUv;

  float t = uTime * 0.006;

  // Single-stage domain warp, shared by every lobe below. Two fbm evaluations for the whole
  // layer — this is a full-frame quad, so anything per-lobe would be paid millions of times.
  vec2 np = uv * vec2(uAspect, 1.0) * 1.9;
  vec2 q = vec2(
    fbm(np + vec2(0.0, t)),
    fbm(np + vec2(4.7, 1.3) - vec2(t, 0.0))
  );
  vec2 wp = uv + 0.085 * q;

  // Scroll shifts the field slightly rather than scrolling it past: this layer is meant to read
  // as the sky BEHIND everything, so it should barely move. It exists to change which hue is
  // dominant as the page descends, not to give the eye something to track.
  float s = uScroll;
  wp += vec2(0.03 * s, -0.05 * s);

  /*
   * The lobes. Between them they cover all four corners and both edges at any aspect ratio —
   * that is the whole contract of this layer, so keep at least one lobe anchored near each
   * corner if these are ever retuned.
   *
   * Hues follow the world layout in Galaxy.tsx (violet and teal weighted to the left, ember warm
   * to the upper right, deep blue through the middle) so the two layers read as one sky rather
   * than as a backdrop with clouds pasted on it.
   */
  vec3 col = vec3(0.0);
  float dens = 0.0;

  // --- left edge: the side that was reading as black, top to bottom ---
  float lTop = lobe(wp, vec2(0.02, 0.88), 0.62);            // top-left corner
  float lMid = lobe(wp, vec2(-0.04, 0.44), 0.58);           // left edge, centre height
  float lLow = lobe(wp, vec2(0.10, 0.06), 0.55);            // bottom-left corner
  // --- middle: the body of the sky ---
  float cMid = lobe(wp, vec2(0.46, 0.52), 0.70);
  float cLow = lobe(wp, vec2(0.60, -0.02), 0.55);           // bottom edge
  // --- right edge ---
  float rTop = lobe(wp, vec2(0.94, 0.86), 0.58);            // top-right corner
  float rLow = lobe(wp, vec2(1.02, 0.18), 0.56);            // bottom-right corner

  col += vec3(0.180, 0.086, 0.420) * lTop;  // violet
  col += vec3(0.031, 0.259, 0.337) * lMid;  // teal
  col += vec3(0.302, 0.063, 0.243) * lLow;  // magenta
  col += vec3(0.055, 0.145, 0.376) * cMid;  // deep blue
  col += vec3(0.110, 0.082, 0.318) * cLow;  // indigo
  col += vec3(0.325, 0.153, 0.059) * rTop;  // ember
  col += vec3(0.031, 0.251, 0.204) * rLow;  // emerald

  dens = lTop + lMid + lLow + cMid + cLow + rTop + rLow;

  // Normalise where lobes overlap, so the middle of the frame — where three or four of them
  // meet — doesn't wash out to a bright grey while the corners stay dim. Without this the layer
  // reads as a vignette in reverse, which is worse than the black corners it replaces.
  col /= max(dens, 1.0);
  dens = min(dens, 1.0);

  // Reuse the warp field as texture, so the wash is not a bare gradient. Cheap: no extra fbm.
  float grain = 0.5 + 0.5 * (q.x * 0.6 + q.y * 0.4);
  dens *= mix(0.72, 1.15, grain);

  // A floor, so even the least-covered pixel carries some colour. This is the actual guarantee
  // against a black corner — the lobes handle the shape, this handles the worst case. Low: the
  // brief is "no dead black corner", not "no black" — the scene is still deep space, and the
  // eye reads the vivid world clouds in front of this only because there is real dark around them.
  dens = max(dens, 0.34);

  float alpha = dens * uOpacity;

  // Wide, near-flat gradients at very low alpha are the worst case for 8-bit quantisation, and
  // this layer is the widest and flattest in the scene — it would band into concentric rings
  // without this. Same treatment as the nebula clouds.
  float dither = ditherLSB(gl_FragCoord.xy, 41.3);
  alpha += dither;
  col += dither;

  gl_FragColor = vec4(col, alpha);
}
`
