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
  float dust = smoothstep(-0.15, 0.45, w.y);

  float spine = envelope * (0.55 + 0.65 * (n * 0.5 + 0.5));
  spine *= 1.0 - 0.5 * dust; // dark dust lanes cutting across the core

  vec3 col = mix(uColorA, uColorB, smoothstep(0.06, 0.55, spine));
  col = mix(col, uColorC, smoothstep(0.45, 1.15, spine));

  float alpha = spine * uOpacity;

  float dither = ditherLSB(gl_FragCoord.xy, 13.7);
  alpha += dither;
  col += dither;

  if (alpha <= 0.0) discard;
  gl_FragColor = vec4(col, alpha);
}
`
