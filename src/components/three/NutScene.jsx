import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, ContactShadows, Lightformer } from '@react-three/drei';
import { AlmondMesh, CashewMesh, PistachioMesh, WalnutMesh, DateMesh } from './NutModels';

function NutCluster({ tier, theme = 'gold' }) {
  const groupRef = useRef();
  const isLite = tier === 'lite';
  const seg = isLite ? 14 : 24;

  // Gentle pointer parallax that stays smooth on touch & desktop
  useFrame((state, rawDelta) => {
    if (!groupRef.current) return;
    const delta = Math.min(rawDelta, 0.05);
    const targetX = state.pointer.y * 0.22;
    const targetY = state.pointer.x * 0.32;
    groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * delta * 3.5;
    groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * delta * 3.5;
  });

  // Shift accent lighting slightly when hero theme switches
  const rimColor = theme === 'leaf' ? '#9ed16b' : theme === 'roast' ? '#e8b95b' : '#f7d88b';

  return (
    <group ref={groupRef} position={[0.9, 0.1, 0]}>
      <pointLight position={[3, 2.5, 3]} intensity={1.8} color={rimColor} />

      {/* Primary Badam (Almond) */}
      <AlmondMesh position={[-0.75, 0.85, 0.6]} rotation={[0.25, 0.3, -0.45]} scale={1.18} phase={0.2} segments={seg} />
      {/* Primary Pista (Pistachio) */}
      <PistachioMesh position={[1.05, 0.72, 0.45]} rotation={[-0.2, 0.5, 0.35]} scale={1.15} phase={1.4} segments={seg} />
      {/* Primary Cashew */}
      <CashewMesh position={[0.05, -0.1, 0.9]} rotation={[0.35, -0.25, 0.4]} scale={1.08} phase={2.1} segments={seg} />
      {/* Primary Walnut */}
      <WalnutMesh position={[1.15, -0.75, 0.1]} rotation={[0.2, -0.35, 0.15]} scale={1.08} phase={3.2} segments={seg} />
      {/* Glossy Medjool Date accent */}
      <DateMesh position={[-1.05, -0.68, 0.35]} rotation={[0.15, 0.4, -0.55]} scale={1.02} phase={4.1} segments={seg} />

      {/* Extra floating background nuts on capable devices */}
      {!isLite && (
        <>
          <AlmondMesh position={[1.85, 0.15, -1.1]} rotation={[0.5, 1.1, 0.3]} scale={0.72} phase={5.0} segments={18} />
          <CashewMesh position={[-1.65, 0.28, -0.95]} rotation={[-0.4, 0.8, -0.3]} scale={0.68} phase={1.8} segments={18} />
          <PistachioMesh position={[-0.2, 1.55, -0.85]} rotation={[0.3, -0.7, 0.6]} scale={0.66} phase={2.9} segments={16} />
          <WalnutMesh position={[-0.25, -1.35, -0.7]} rotation={[-0.2, 0.6, -0.25]} scale={0.64} phase={3.8} segments={16} />
          <DateMesh position={[1.6, 1.45, -1.4]} rotation={[0.4, -0.2, 0.5]} scale={0.62} phase={0.9} segments={16} />
        </>
      )}
    </group>
  );
}

class SceneErrorBoundary extends React.Component {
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

export default function NutScene({ tier = 'high', theme = 'gold', fallback = null, className = '' }) {
  const isLite = tier === 'lite';

  return (
    <SceneErrorBoundary fallback={fallback}>
      <div className={`w-full h-full ${className}`} style={{ touchAction: 'pan-y' }}>
        <Canvas
          shadows={!isLite}
          dpr={isLite ? [1, 1] : [1, 1.75]}
          camera={{ position: [0, 0.1, 6.2], fov: 38 }}
          gl={{
            antialias: !isLite,
            alpha: true,
            powerPreference: isLite ? 'low-power' : 'high-performance',
          }}
        >
          <ambientLight intensity={0.68} color="#fff6e6" />
          <directionalLight
            position={[4, 6, 5]}
            intensity={1.65}
            color="#fff2d6"
            castShadow={!isLite}
            shadow-mapSize={[512, 512]}
          />
          <directionalLight position={[-4, -2, -2]} intensity={0.75} color="#deb957" />

          <Suspense fallback={null}>
            <NutCluster tier={tier} theme={theme} />
            {!isLite && (
              <>
                <Environment resolution={128} frames={1}>
                  <Lightformer intensity={2.2} position={[0, 5, 2]} scale={[10, 4, 1]} color="#fff3d6" />
                  <Lightformer intensity={1.3} position={[-6, 1, 3]} scale={[6, 6, 1]} color="#deb957" />
                  <Lightformer intensity={0.9} position={[6, -2, 2]} scale={[6, 6, 1]} color="#88b566" />
                </Environment>
                <ContactShadows
                  position={[0.8, -2.05, 0]}
                  opacity={0.32}
                  scale={10}
                  blur={2.8}
                  far={4.5}
                  color="#24140e"
                />
              </>
            )}
          </Suspense>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
