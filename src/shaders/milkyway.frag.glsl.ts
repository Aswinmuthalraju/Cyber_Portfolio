import noiseCommon from './common.glsl.ts'

export default /* glsl */ `
${noiseCommon}

uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;

varying vec2 vUv;

void main() {
  float dy = abs(vUv.y - 0.5) * 2.0;
  float core = exp(-dy * dy * 2.6);

  // The gaussian alone still carries ~4% alpha at dy = 1. Under additive blending on a near
  // black sky that is plainly visible, and because this plane is NOT billboarded it shows up
  // as two dead-straight lines running the full length of the band — the most obvious of the
  // "it has lines" artifacts. Forcing the profile to zero before the quad's edge removes it.
  core *= 1.0 - smoothstep(0.35, 0.8, dy);

  // Narrow, because the quad is now much longer than the screen and both ends sit well outside
  // the frame. A 22% fade at each end was eating 272 of the quad's 620 units, leaving only ~348
  // units of solid band against a screen diagonal of 375-500 at this depth — which is why the
  // band visibly petered out halfway across the hero instead of running edge to edge.
  float edgeFade = smoothstep(0.0, 0.06, vUv.x) * smoothstep(1.0, 0.94, vUv.x);

  float envelope = core * edgeFade;
  // Early out before any noise. The band is a full-width quad but its profile is zero across
  // the outer fifth of its height, and it is the single largest piece of screen this scene
  // shades — every fbm skipped here is skipped for a lot of pixels.
  if (envelope <= 0.0) discard;

  // Low x multiplier on purpose. Tied too tightly to the quad's aspect (7.5 was one attempt)
  // the band grows fine, busy, high-frequency detail across what is the biggest object on
  // screen, and the whole frame goes back to looking like marbled oil. It should read as a soft
  // wash of distant unresolved stars.
  vec2 flow = vec2(vUv.x * 4.2 + uTime * 0.012, vUv.y * 1.7);

  // Domain-warped, matching the nebula clouds so the band merges into them instead of sitting
  // on top as a separate, obviously-different texture. Three fbm evaluations, not four: the
  // dust lanes reuse the warp field rather than sampling their own.
  vec2 w = vec2(fbm(flow), fbm(flow + vec2(3.1, 7.4)));
  float n = fbm(flow + 1.6 * w);
  // Reuse the existing noise field here; a fourth full-screen FBM pass cost a visible frame
  // rate drop on medium devices without adding meaningful structure to the dust lanes.
  float fineCloud = 0.5 + 0.5 * n;
  float dust = smoothstep(-0.1, 0.5, w.y + (fineCloud - 0.5) * 0.5);

  // Layer broad gas, fine cloud structure, and broken dust lanes instead of a smooth neon stripe.
  float spine = envelope * (0.38 + 0.72 * (n * 0.5 + 0.5));
  spine *= 0.72 + 0.5 * fineCloud;
  spine *= 1.0 - 0.46 * dust;

  vec3 col = mix(uColorA, uColorB, smoothstep(0.06, 0.55, spine));
  col = mix(col, uColorC, smoothstep(0.45, 1.15, spine));
  col *= 1.8;

  // Small warm stars live inside the galactic plane. A seeded jitter keeps them irregular rather
  // than forming a visible grid; their low brightness lets the foreground star shells stay clear.
  vec2 starGrid = flow * vec2(68.0, 48.0);
  vec2 cell = floor(starGrid);
  float starSeed = hash12(cell + 4.1);
  vec2 starPosition = vec2(starSeed, fract(starSeed * 17.13));
  float starDistance = length(fract(starGrid) - starPosition);
  float starRoll = hash12(cell + 31.9);
  float starChance = smoothstep(0.68, 0.97, starRoll);
  float embeddedStar = (1.0 - smoothstep(0.022, 0.075, starDistance)) * starChance * envelope;
  vec3 starTint = mix(vec3(0.44, 0.6, 1.0), vec3(1.0, 0.74, 0.48), fract(starRoll * 23.7));
  col += starTint * embeddedStar * 1.3;

  float alpha = spine * uOpacity + embeddedStar * 0.65;

  float dither = ditherLSB(gl_FragCoord.xy, 13.7);
  alpha += dither;
  col += dither;

  if (alpha <= 0.0) discard;
  gl_FragColor = vec4(col, alpha);
}
`
