export default /* glsl */ `
uniform vec3 uColor;
uniform float uOpacity;

varying float vBrightness;
varying float vSeed;

void main() {
  vec2 uv = gl_PointCoord - vec2(0.5);
  float d = length(uv) * 2.0;

  float core = smoothstep(1.0, 0.0, d);
  float glow = smoothstep(1.0, 0.15, d) * 0.5;
  float alpha = clamp(core * core + glow, 0.0, 1.0) * vBrightness * uOpacity;

  vec3 hot = mix(uColor, vec3(1.0), 0.35 + 0.25 * vBrightness);
  vec3 col = mix(uColor, hot, core);

  if (alpha < 0.005) discard;
  gl_FragColor = vec4(col, alpha);
}
`
