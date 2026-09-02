/**
 * Deterministic linear-congruential RNG.
 *
 * Seeded rather than Math.random so the star and dust fields are laid out identically on every
 * load — an unseeded field would reshuffle itself on any remount (a quality-tier change remounts
 * these meshes), which reads as the sky flickering.
 *
 * Shared because Starfield.tsx and Particles.tsx each carried a byte-identical private copy.
 */
export function createSeededRng(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}
