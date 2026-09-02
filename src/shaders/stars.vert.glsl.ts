export default /* glsl */ `
attribute float aSize;
attribute float aBrightness;
attribute float aSeed;

#ifdef DUST_DRIFT
/*
 * Foreground dust only (Particles.tsx). Each mote drifts at its own constant velocity and wraps
 * inside a cube of half-extent uDriftBounds.
 *
 * This used to be a JS loop: every frame, for every mote, three multiply-adds and three wraps on
 * the CPU, then the entire position buffer re-uploaded to the GPU with needsUpdate. That is a
 * per-frame allocation-free but bandwidth-heavy round trip to compute something that is a pure
 * function of (origin, velocity, time) — exactly what a vertex shader is for. The positions
 * attribute is now static and uploaded once.
 */
attribute vec3 aVelocity;
uniform float uDriftBounds;
#endif

uniform float uTime;
uniform float uPixelRatio;
uniform float uSize;
uniform float uMaxSize;
uniform float uNearFade;

varying float vBrightness;
varying float vSeed;

void main() {
  vec3 pos = position;

#ifdef DUST_DRIFT
  pos += aVelocity * uTime;
  // Wrap into [-uDriftBounds, uDriftBounds]. GLSL mod() is floor-based, so this is correct for
  // negative coordinates too — no branch needed.
  float range = uDriftBounds * 2.0;
  pos = mod(pos + uDriftBounds, range) - uDriftBounds;
#endif

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  float dist = -mvPosition.z;

  float twinkle = 0.6 + 0.4 * sin(uTime * (0.8 + aSeed * 1.7) + aSeed * 62.831);

  /*
   * Both of the guards below exist for the same reason: every one of these point layers is a
   * cloud centred on the WORLD ORIGIN, and the camera flies from z=+5 to z=-42 straight through
   * the middle of it. So dist is not bounded below by the layer's inner radius — it goes to
   * zero for whatever happens to be beside the camera at the time.
   *
   * Without a clamp, 300.0 / dist then blows the sprite up to hundreds of pixels: a dust mote
   * two units away drew a ~1300px soft disc across the middle of the page. That is the "big
   * grey blobs sitting on top of everything, like an image pasted in without its background
   * removed" artifact — it never read as a star because nothing that size can.
   */
  float nearFade = smoothstep(uNearFade * 0.3, uNearFade, dist);
  vBrightness = aBrightness * twinkle * nearFade;
  vSeed = aSeed;

  gl_Position = projectionMatrix * mvPosition;
  gl_PointSize = min(aSize * uSize * uPixelRatio * (300.0 / max(dist, 0.001)), uMaxSize * uPixelRatio);
}
`
