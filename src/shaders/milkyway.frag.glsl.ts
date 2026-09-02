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
  core *= 1.0 - smoothstep(0.5, 1.0, dy);

  vec2 flow = vec2(vUv.x * 3.2 + uTime * 0.012, vUv.y * 1.7);

  // Domain-warped, matching the nebula clouds so the band merges into them instead of sitting
  // on top as a separate, obviously-different texture.
  vec2 w = vec2(fbm(flow), fbm(flow + vec2(3.1, 7.4)));
  float n = fbm(flow + 1.6 * w);
  float dust = smoothstep(0.05, 0.55, fbm(flow * 1.9 + 2.2 * w + vec2(1.7, 0.9)));

  float spine = core * (0.55 + 0.65 * (n * 0.5 + 0.5));
  spine *= 1.0 - 0.55 * dust; // dark dust lanes cutting across the core

  vec3 col = mix(uColorA, uColorB, smoothstep(0.06, 0.55, spine));
  col = mix(col, uColorC, smoothstep(0.45, 1.0, spine));
  col += uColorC * pow(spine, 3.0) * 0.9;

  // Wider than the old 0.12 margin: a short fade still reads as a cut-off end rather than a
  // band trailing away into the distance.
  float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
  float alpha = spine * uOpacity * edgeFade;

  float dither = ditherLSB(gl_FragCoord.xy, 13.7);
  alpha += dither;
  col += dither;

  if (alpha <= 0.0) discard;
  gl_FragColor = vec4(col, alpha);
}
`
