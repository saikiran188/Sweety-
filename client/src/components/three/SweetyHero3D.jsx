import { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || null;
    }
    return this.props.children;
  }
}

/**
 * Rotating glossy 3D blood drop hero element with an orbiting energy ring.
 */
function GlossyBloodDrop({ position = [0, 0.1, 0], scale = 1 }) {
  const groupRef = useRef();
  const ringRef = useRef();

  const dropGeometry = useMemo(() => {
    const points = [];
    const segments = 32;
    for (let i = 0; i <= segments; i += 1) {
      const t = i / segments; // 0 (bottom) -> 1 (tip)
      const y = (t - 0.4) * 2.2;
      // Smooth teardrop radius curve
      const r = Math.sin(t * Math.PI) * Math.pow(1 - t * 0.62, 0.7) * 0.92;
      points.push(new THREE.Vector2(Math.max(0, r), y));
    }
    return new THREE.LatheGeometry(points, 48);
  }, []);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.55;
      groupRef.current.position.y =
        position[1] + Math.sin(state.clock.elapsedTime * 1.4) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.7;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh geometry={dropGeometry} castShadow>
        <meshPhysicalMaterial
          color="#4f46e5"
          emissive="#3b82f6"
          emissiveIntensity={0.22}
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
          clearcoatRoughness={0.06}
          ior={1.45}
          reflectivity={0.9}
        />
      </mesh>
      {/* Inner core glow */}
      <mesh position={[0, -0.22, 0]}>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshStandardMaterial
          color="#a78bfa"
          emissive="#8b5cf6"
          emissiveIntensity={0.85}
          transparent
          opacity={0.55}
        />
      </mesh>
      {/* Orbiting ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[1.05, 0.032, 16, 64]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#7c3aed"
          emissiveIntensity={0.65}
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>
    </group>
  );
}

/**
 * Floating 3D glucose molecule cluster (hexagonal ring of atoms).
 */
function GlucoseMolecule({ position = [-2.2, 0.6, -0.8], scale = 0.45, speed = 1 }) {
  const ref = useRef();

  const atoms = useMemo(() => {
    const list = [];
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      list.push({
        pos: [Math.cos(angle) * 0.8, Math.sin(angle) * 0.8, (i % 2 === 0 ? 1 : -1) * 0.18],
        color: i % 2 === 0 ? '#8b5cf6' : '#38bdf8',
      });
    }
    return list;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.x += delta * 0.25 * speed;
      ref.current.rotation.y += delta * 0.35 * speed;
    }
  });

  return (
    <Float speed={1.6 * speed} rotationIntensity={0.5} floatIntensity={0.6}>
      <group ref={ref} position={position} scale={scale}>
        {atoms.map((atom, idx) => (
          <mesh key={idx} position={atom.pos}>
            <sphereGeometry args={[0.24, 20, 20]} />
            <meshPhysicalMaterial
              color={atom.color}
              roughness={0.18}
              metalness={0.15}
              clearcoat={0.8}
            />
          </mesh>
        ))}
        <mesh>
          <torusGeometry args={[0.8, 0.045, 12, 36]} />
          <meshStandardMaterial color="#e0e7ff" roughness={0.3} metalness={0.2} />
        </mesh>
      </group>
    </Float>
  );
}

/**
 * Floating 3D medical cross icon.
 */
function MedicalCross({ position = [2.2, 0.8, -1], scale = 0.35 }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.4;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.55}>
      <group ref={ref} position={position} scale={scale}>
        <RoundedBox args={[0.45, 1.35, 0.3]} radius={0.08} smoothness={4}>
          <meshPhysicalMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={0.25}
            roughness={0.15}
            clearcoat={0.9}
          />
        </RoundedBox>
        <RoundedBox args={[1.35, 0.45, 0.3]} radius={0.08} smoothness={4}>
          <meshPhysicalMaterial
            color="#60a5fa"
            emissive="#3b82f6"
            emissiveIntensity={0.25}
            roughness={0.15}
            clearcoat={0.9}
          />
        </RoundedBox>
      </group>
    </Float>
  );
}

/**
 * 3D chart bars that rise smoothly as glucose data loads.
 */
function RisingBar({ x, targetHeight, color }) {
  const meshRef = useRef();

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const current = meshRef.current.scale.y;
    const next = THREE.MathUtils.lerp(current, targetHeight, Math.min(1, delta * 3.5));
    meshRef.current.scale.y = next;
    meshRef.current.position.y = -1.25 + next * 0.5;
  });

  return (
    <mesh ref={meshRef} position={[x, -1.2, 0]} scale={[1, 0.05, 1]}>
      <boxGeometry args={[0.24, 1, 0.24]} />
      <meshPhysicalMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.18}
        roughness={0.18}
        clearcoat={0.85}
      />
    </mesh>
  );
}

function RisingChartBars({ values = [96, 132, 118, 145, 110] }) {
  const palette = ['#60a5fa', '#8b5cf6', '#14b8a6', '#7c3aed', '#38bdf8'];
  const normalized = values.slice(0, 5).map((v) => {
    const clamped = Math.max(40, Math.min(240, Number(v) || 100));
    return 0.35 + ((clamped - 40) / 200) * 1.15;
  });

  return (
    <group position={[1.75, 0, -0.3]}>
      {normalized.map((height, idx) => (
        <RisingBar
          key={`${idx}-${height.toFixed(2)}`}
          x={(idx - (normalized.length - 1) / 2) * 0.36}
          targetHeight={height}
          color={palette[idx % palette.length]}
        />
      ))}
    </group>
  );
}

export default function SweetyHero3D({
  className = 'w-full h-64',
  barValues,
  showChartBars = true,
  compact = false,
}) {
  const bars = barValues && barValues.length > 0 ? barValues : [98, 138, 118, 145, 126];

  return (
    <WebGLErrorBoundary fallback={null}>
      <div className={className} aria-hidden="true">
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.2, compact ? 4.4 : 4.9], fov: 42 }}
          gl={{ alpha: true, antialias: true }}
        >
          {/* Soft blue, purple, and white lighting */}
          <ambientLight intensity={0.9} color="#ffffff" />
          <directionalLight position={[4, 6, 5]} intensity={1.35} color="#eff6ff" />
          <pointLight position={[-4, -2, 3]} intensity={1.5} color="#7c3aed" />
          <pointLight position={[3, 2, 3]} intensity={1.2} color="#38bdf8" />

          <GlossyBloodDrop
            position={showChartBars ? [-0.65, 0.15, 0.2] : [0, 0.1, 0.2]}
            scale={compact ? 0.85 : 1}
          />

          <GlucoseMolecule position={[-2.35, 0.85, -0.9]} scale={0.42} speed={1} />
          <GlucoseMolecule position={[0.45, 1.25, -1.4]} scale={0.32} speed={0.8} />
          <MedicalCross position={[2.25, 1.0, -1.1]} scale={0.34} />
          <MedicalCross position={[-2.1, -0.85, -1.2]} scale={0.26} />

          {showChartBars && <RisingChartBars values={bars} />}

          <Sparkles
            count={28}
            scale={[6, 3.5, 2]}
            size={2.2}
            speed={0.35}
            color="#a78bfa"
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
