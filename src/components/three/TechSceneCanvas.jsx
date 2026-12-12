import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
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

function BlueParticleField({ count = 240 }) {
  const pointsRef = useRef(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, [count]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.035;
    pointsRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.08;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#00e5ff"
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function OrbitalTechCore({ showCore = true }) {
  const groupRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const coreRef = useRef(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.8) * 0.18;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.25;
      ring1Ref.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.4) * 0.12;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y -= delta * 0.3;
      ring2Ref.current.rotation.z = -Math.PI / 4;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.22;
      coreRef.current.rotation.x += delta * 0.12;
    }
  });

  if (!showCore) return null;

  return (
    <group ref={groupRef} position={[0, 0, -1.5]}>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.35, 1]} />
        <meshBasicMaterial color="#0077ff" wireframe transparent opacity={0.28} />
      </mesh>
      <mesh ref={ring1Ref}>
        <torusGeometry args={[2.35, 0.018, 12, 90]} />
        <meshBasicMaterial color="#00e5ff" transparent opacity={0.45} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[2.95, 0.014, 12, 90]} />
        <meshBasicMaterial color="#0077ff" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}

export default function TechSceneCanvas({
  className = '',
  showOrbitalCore = true,
  particleCountDesktop = 260,
  particleCountMobile = 110,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  if (prefersReducedMotion) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,119,255,0.16),transparent_60%)] ${className}`}
      />
    );
  }

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      <WebGLErrorBoundary
        fallback={
          <div className="h-full w-full bg-[radial-gradient(circle_at_center,rgba(0,119,255,0.18),transparent_60%)]" />
        }
      >
        <Canvas
          camera={{ position: [0, 0, 6], fov: 50 }}
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
        >
          <BlueParticleField count={isMobile ? particleCountMobile : particleCountDesktop} />
          <OrbitalTechCore showCore={showOrbitalCore} />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
