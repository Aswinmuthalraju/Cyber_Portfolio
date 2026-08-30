import { useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

const bandVert = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const bandFrag = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.55;
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.5));
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.05;
      a *= 0.48;
    }
    return v;
  }

  void main() {
    float d = abs(vUv.y - 0.5) * 2.0;
    float core = exp(-d * d * 3.2);

    vec2 uvFlow = vec2(vUv.x * 3.5 + uTime * 0.015, vUv.y * 1.8);
    float n = fbm(uvFlow);
    float dust = smoothstep(0.42, 0.78, fbm(uvFlow * 1.8 + vec2(1.7, 0.9)));

    float spine = smoothstep(0.0, 0.9, core) * (0.6 + 0.4 * n);
    spine *= (1.0 - 0.45 * dust);

    vec3 col = mix(uColorA, uColorB, smoothstep(0.1, 0.6, spine));
    col = mix(col, uColorC, smoothstep(0.55, 1.0, spine));

    float edgeFade = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    float alpha = spine * uOpacity * edgeFade;

    gl_FragColor = vec4(col, alpha);
  }
`

interface MilkyWayBandProps {
  length?: number
  width?: number
  angle?: number
  position?: [number, number, number]
  opacity?: number
  reducedMotion?: boolean
}

/* oxlint-disable react/immutability */
export default function MilkyWayBand({
  length = 620,
  width = 90,
  angle = -38,
  position = [0, 20, -260],
  opacity = 0.5,
  reducedMotion = false,
}: MilkyWayBandProps) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color('#352080') },
      uColorB: { value: new THREE.Color('#7C5CFF') },
      uColorC: { value: new THREE.Color('#3FD8FF') },
      uOpacity: { value: opacity },
    }),
    [opacity],
  )

  useFrame((_, delta) => {
    if (!reducedMotion) uniforms.uTime.value += delta
  })

  return (
    <mesh
      position={position}
      rotation={[0, 0, THREE.MathUtils.degToRad(angle)]}
      frustumCulled={false}
    >
      <planeGeometry args={[length, width, 1, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={bandVert}
        fragmentShader={bandFrag}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
