import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

interface MilkyWayBandProps {
  angle?: number
  length?: number
  width?: number
  position?: [number, number, number]
  opacity?: number
  reducedMotion?: boolean
}

const bandVert = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const bandFrag = /* glsl */ `
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uOpacity;

varying vec2 vUv;

float hash(float n) { return fract(sin(n) * 43758.5453123); }

float noise1D(float x) {
  float i = floor(x);
  float f = fract(x);
  float a = hash(i);
  float b = hash(i + 1.0);
  return mix(a, b, smoothstep(0.0, 1.0, f));
}

float fbm1D(float x) {
  float sum = 0.0;
  float amp = 0.5;
  float freq = 1.0;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise1D(x * freq);
    freq *= 2.17;
    amp *= 0.55;
  }
  return sum;
}

void main() {
  float widthFalloff = smoothstep(0.0, 0.5, vUv.y) * smoothstep(1.0, 0.5, vUv.y);
  float lengthFalloff = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);

  float drift = uTime * 0.01;
  float density = fbm1D(vUv.x * 9.0 + drift) * 0.6 + fbm1D(vUv.x * 23.0 - drift * 1.6 + vUv.y * 4.0) * 0.4;
  float coreBand = smoothstep(0.85, 0.5, abs(vUv.y - 0.5) * 2.0);

  vec3 col = mix(uColorA, uColorB, smoothstep(0.2, 0.8, density));
  col = mix(col, uColorC, coreBand * 0.5);

  float alpha = widthFalloff * lengthFalloff * (0.35 + 0.65 * density) * uOpacity;

  if (alpha < 0.003) discard;
  gl_FragColor = vec4(col, alpha);
}
`

export default function MilkyWayBand({
  angle = 20,
  length = 900,
  width = 150,
  position = [0, 20, -260],
  opacity = 0.5,
  reducedMotion = false,
}: MilkyWayBandProps) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColorA: { value: new THREE.Color('#352080') },
          uColorB: { value: new THREE.Color('#7C5CFF') },
          uColorC: { value: new THREE.Color('#3FD8FF') },
          uOpacity: { value: opacity },
        },
        vertexShader: bandVert,
        fragmentShader: bandFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  )

  useEffect(() => {
    material.uniforms.uOpacity.value = opacity
  }, [material, opacity])

  useEffect(() => () => material.dispose(), [material])

  useFrame((_, delta) => {
    if (!reducedMotion) material.uniforms.uTime.value += delta
  })

  return (
    <mesh
      position={position}
      rotation={[0, 0, THREE.MathUtils.degToRad(angle)]}
      material={material}
      frustumCulled={false}
    >
      <planeGeometry args={[length, width, 1, 1]} />
    </mesh>
  )
}
