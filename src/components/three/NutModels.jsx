import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createSeededNoiseCanvas(baseHex, streakHex, style = 'almond') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (style === 'almond') {
    ctx.strokeStyle = streakHex;
    for (let i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.14 + Math.random() * 0.2;
      ctx.lineWidth = 1 + Math.random() * 2.5;
      const x = Math.random() * 256;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (Math.random() - 0.5) * 18, 90, x + (Math.random() - 0.5) * 18, 170, x, 256);
      ctx.stroke();
    }
    ctx.globalAlpha = 0.18;
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = '#3d220f';
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 0.8 + Math.random() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'date') {
    for (let i = 0; i < 38; i++) {
      ctx.globalAlpha = 0.18 + Math.random() * 0.18;
      ctx.strokeStyle = streakHex;
      ctx.lineWidth = 1.5 + Math.random() * 3;
      const y = (i / 38) * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y + (Math.random() - 0.5) * 16, 170, y + (Math.random() - 0.5) * 16, 256, y);
      ctx.stroke();
    }
  } else if (style === 'walnut') {
    for (let i = 0; i < 55; i++) {
      ctx.globalAlpha = 0.25 + Math.random() * 0.25;
      ctx.strokeStyle = streakHex;
      ctx.lineWidth = 3 + Math.random() * 4;
      const sx = Math.random() * 256;
      const sy = Math.random() * 256;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(
        sx + (Math.random() - 0.5) * 60,
        sy + (Math.random() - 0.5) * 60,
        sx + (Math.random() - 0.5) * 90,
        sy + (Math.random() - 0.5) * 90
      );
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 160; i++) {
      ctx.globalAlpha = 0.08 + Math.random() * 0.1;
      ctx.fillStyle = streakHex;
      ctx.beginPath();
      ctx.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function useTapSpring(basePosition, baseRotation, phaseOffset = 0, floatAmp = 0.18) {
  const ref = useRef();
  const impulse = useRef(0);
  const [hovered, setHovered] = useState(false);

  const handleTap = (e) => {
    e.stopPropagation();
    impulse.current = 1.85;
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime + phaseOffset;
    if (!ref.current) return;

    impulse.current = Math.max(0, impulse.current - delta * 2.1);
    const spinBoost = impulse.current * 4.2;
    const bounce = Math.sin(t * 1.1) * floatAmp + Math.sin(impulse.current * Math.PI) * 0.35;

    ref.current.position.x = basePosition[0] + Math.sin(t * 0.55) * 0.08;
    ref.current.position.y = basePosition[1] + bounce;
    ref.current.position.z = basePosition[2] + Math.cos(t * 0.45) * 0.06;

    ref.current.rotation.x = baseRotation[0] + Math.sin(t * 0.65) * 0.16 + impulse.current * 0.4;
    ref.current.rotation.y += delta * (0.28 + spinBoost);
    ref.current.rotation.z = baseRotation[2] + Math.cos(t * 0.5) * 0.14;

    const targetScale = hovered ? 1.12 : 1 + impulse.current * 0.08;
    ref.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      Math.min(1, delta * 9)
    );
  });

  return {
    ref,
    handlers: {
      onClick: handleTap,
      onPointerOver: (e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      },
      onPointerOut: () => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      },
    },
  };
}

export function AlmondMesh({ position, rotation = [0.2, 0, -0.35], scale = 1, phase = 0, segments = 24 }) {
  const { ref, handlers } = useTapSpring(position, rotation, phase, 0.22);

  const { geometry, texture } = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      // Classic teardrop almond profile
      const radius = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.48 * (1 - 0.18 * t);
      const y = (t - 0.48) * 1.38;
      pts.push(new THREE.Vector2(Math.max(0.004, radius), y));
    }
    const geo = new THREE.LatheGeometry(pts, segments);
    // Flatten slightly like a real almond
    geo.scale(1.0, 1.0, 0.58);
    geo.computeVertexNormals();
    const tex = createSeededNoiseCanvas('#a96c35', '#6e401a', 'almond');
    return { geometry: geo, texture: tex };
  }, [segments]);

  return (
    <group ref={ref} position={position} {...handlers}>
      <mesh geometry={geometry} scale={scale} castShadow receiveShadow>
        <meshStandardMaterial
          map={texture}
          bumpMap={texture}
          bumpScale={0.035}
          roughness={0.58}
          metalness={0.06}
        />
      </mesh>
    </group>
  );
}

export function CashewMesh({ position, rotation = [0.4, 0.2, 0.5], scale = 1, phase = 1.2, segments = 22 }) {
  const { ref, handlers } = useTapSpring(position, rotation, phase, 0.2);

  const { bodyGeo, texture } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.48, -0.34, 0),
      new THREE.Vector3(-0.18, 0.18, 0.04),
      new THREE.Vector3(0.28, 0.28, -0.02),
      new THREE.Vector3(0.52, -0.06, 0),
    ]);
    const geo = new THREE.TubeGeometry(curve, segments, 0.255, Math.max(12, Math.floor(segments * 0.7)), false);
    const tex = createSeededNoiseCanvas('#ecd8b1', '#c79f68', 'smooth');
    return { bodyGeo: geo, texture: tex };
  }, [segments]);

  return (
    <group ref={ref} position={position} scale={scale} {...handlers}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={texture}
          roughness={0.44}
          metalness={0.03}
          color="#f2e2c2"
        />
      </mesh>
      {/* Smooth rounded cashew caps */}
      <mesh position={[-0.48, -0.34, 0]} castShadow>
        <sphereGeometry args={[0.255, 16, 16]} />
        <meshStandardMaterial map={texture} roughness={0.44} color="#efdcb8" />
      </mesh>
      <mesh position={[0.52, -0.06, 0]} castShadow>
        <sphereGeometry args={[0.255, 16, 16]} />
        <meshStandardMaterial map={texture} roughness={0.44} color="#e7cfa3" />
      </mesh>
    </group>
  );
}

export function PistachioMesh({ position, rotation = [-0.25, 0.4, 0.3], scale = 1, phase = 2.4, segments = 20 }) {
  const { ref, handlers } = useTapSpring(position, rotation, phase, 0.19);

  const shellTex = useMemo(() => createSeededNoiseCanvas('#dfd1b2', '#b89f79', 'smooth'), []);

  return (
    <group ref={ref} position={position} scale={scale} {...handlers}>
      {/* Vibrant green pistachio kernel inside */}
      <mesh scale={[0.72, 1.0, 0.56]} castShadow receiveShadow>
        <sphereGeometry args={[0.42, segments, segments]} />
        <meshStandardMaterial color="#6e9e3c" roughness={0.5} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.18, 0.14]} scale={[0.45, 0.55, 0.25]}>
        <sphereGeometry args={[0.3, 12, 12]} />
        <meshStandardMaterial color="#96ba55" roughness={0.55} />
      </mesh>
      {/* Left split shell half */}
      <mesh position={[-0.14, -0.02, 0.04]} rotation={[0.05, -0.35, 0.18]} scale={[0.64, 1.05, 0.72]} castShadow>
        <sphereGeometry args={[0.44, segments, segments, Math.PI * 0.5, Math.PI]} />
        <meshStandardMaterial map={shellTex} roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
      {/* Right split shell half */}
      <mesh position={[0.16, -0.02, -0.02]} rotation={[0.02, 0.45, -0.22]} scale={[0.64, 1.05, 0.72]} castShadow>
        <sphereGeometry args={[0.44, segments, segments, -Math.PI * 0.5, Math.PI]} />
        <meshStandardMaterial map={shellTex} roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function WalnutMesh({ position, rotation = [0.3, -0.3, 0.15], scale = 1, phase = 3.5, segments = 22 }) {
  const { ref, handlers } = useTapSpring(position, rotation, phase, 0.17);

  const texture = useMemo(() => createSeededNoiseCanvas('#9c6b3b', '#4d2e14', 'walnut'), []);

  return (
    <group ref={ref} position={position} scale={scale} {...handlers}>
      {/* Left butterfly lobe */}
      <mesh position={[-0.22, 0.06, 0]} rotation={[0, 0, 0.22]} scale={[0.78, 1.05, 0.52]} castShadow receiveShadow>
        <sphereGeometry args={[0.42, segments, segments]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={texture}
          bumpScale={0.09}
          roughness={0.68}
          metalness={0.05}
        />
      </mesh>
      {/* Right butterfly lobe */}
      <mesh position={[0.22, 0.06, 0]} rotation={[0, 0, -0.22]} scale={[0.78, 1.05, 0.52]} castShadow receiveShadow>
        <sphereGeometry args={[0.42, segments, segments]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={texture}
          bumpScale={0.09}
          roughness={0.68}
          metalness={0.05}
        />
      </mesh>
      {/* Lower rounded ridge */}
      <mesh position={[0, -0.26, 0]} scale={[0.92, 0.65, 0.48]} castShadow>
        <sphereGeometry args={[0.36, 16, 16]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={texture}
          bumpScale={0.08}
          roughness={0.7}
        />
      </mesh>
    </group>
  );
}

export function DateMesh({ position, rotation = [0.15, 0.3, -0.5], scale = 1, phase = 4.6, segments = 22 }) {
  const { ref, handlers } = useTapSpring(position, rotation, phase, 0.21);

  const texture = useMemo(() => createSeededNoiseCanvas('#4d2415', '#2a1109', 'date'), []);

  return (
    <group ref={ref} position={position} scale={scale} {...handlers}>
      <mesh scale={[0.62, 1.18, 0.6]} castShadow receiveShadow>
        <sphereGeometry args={[0.52, segments, segments]} />
        <meshStandardMaterial
          map={texture}
          bumpMap={texture}
          bumpScale={0.045}
          roughness={0.28}
          metalness={0.08}
          color="#5d2d1b"
        />
      </mesh>
    </group>
  );
}
