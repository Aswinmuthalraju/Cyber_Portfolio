export default /* glsl */ `
attribute float aSize;
attribute float aBrightness;
attribute float aSeed;

uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;

varying float vBrightness;
varying float vSeed;

void main() {
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

  float twinkle = 0.6 + 0.4 * sin(uTime * (0.8 + aSeed * 1.7) + aSeed * 62.831);
  vBrightness = aBrightness * twinkle;
  vSeed = aSeed;

  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = aSize * uSize * uPixelRatio * (300.0 / -mvPosition.z);
}
`
