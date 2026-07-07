"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Html, PerspectiveCamera } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Group, Mesh } from "three";

function useLowPowerMode() {
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    const forceWebGL = new URLSearchParams(window.location.search).has("forceWebGL");
    if (forceWebGL) {
      setLowPower(false);
      return;
    }

    const cores = navigator.hardwareConcurrency ?? 8;
    setLowPower(cores <= 4);
  }, []);

  return lowPower;
}

function Dunes() {
  const groupRef = useRef<Group>(null);
  const duneRows = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({
        y: -1.3 - index * 0.11,
        z: -2.4 - index * 0.55,
        scale: 4.6 + index * 1.2,
        color: index % 2 === 0 ? "#8a542b" : "#6f3e24"
      })),
    []
  );

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.x = Math.sin(clock.elapsedTime * 0.08) * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      {duneRows.map((dune, index) => (
        <mesh
          key={`${dune.z}-${index}`}
          position={[0, dune.y, dune.z]}
          rotation={[-Math.PI / 2.8, 0, 0]}
          scale={[dune.scale, 0.24, 1.2]}
        >
          <sphereGeometry args={[1, 24, 8, 0, Math.PI]} />
          <meshStandardMaterial color={dune.color} roughness={0.9} metalness={0.04} />
        </mesh>
      ))}
    </group>
  );
}

function CamelSilhouette() {
  const groupRef = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.position.x = -3 + ((clock.elapsedTime * 0.07) % 6);
      groupRef.current.position.y = -0.98 + Math.sin(clock.elapsedTime * 1.2) * 0.015;
    }
  });

  return (
    <group ref={groupRef} position={[-3, -1, -4.4]} scale={0.22}>
      <mesh position={[0, 0.25, 0]}>
        <boxGeometry args={[1.8, 0.48, 0.2]} />
        <meshStandardMaterial color="#17100d" />
      </mesh>
      <mesh position={[-0.28, 0.72, 0]}>
        <coneGeometry args={[0.34, 0.7, 5]} />
        <meshStandardMaterial color="#17100d" />
      </mesh>
      <mesh position={[0.4, 0.68, 0]}>
        <coneGeometry args={[0.28, 0.58, 5]} />
        <meshStandardMaterial color="#17100d" />
      </mesh>
      <mesh position={[1.03, 0.48, 0]} rotation={[0, 0, -0.35]}>
        <boxGeometry args={[0.18, 0.72, 0.16]} />
        <meshStandardMaterial color="#17100d" />
      </mesh>
      <mesh position={[1.18, 0.84, 0]}>
        <boxGeometry args={[0.42, 0.24, 0.16]} />
        <meshStandardMaterial color="#17100d" />
      </mesh>
      {[-0.68, -0.18, 0.42, 0.78].map((x) => (
        <mesh key={x} position={[x, -0.35, 0]} rotation={[0, 0, x < 0 ? 0.08 : -0.08]}>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color="#17100d" />
        </mesh>
      ))}
    </group>
  );
}

function Oasis() {
  const waterRef = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.scale.x = 1 + Math.sin(clock.elapsedTime * 1.7) * 0.02;
      waterRef.current.scale.y = 1 + Math.cos(clock.elapsedTime * 1.3) * 0.03;
    }
  });

  return (
    <group position={[2.1, -1.07, -3.1]}>
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} scale={[0.95, 0.28, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial color="#46d3c8" emissive="#0e827c" emissiveIntensity={0.2} transparent opacity={0.48} />
      </mesh>
      <Float speed={0.7} rotationIntensity={0.05} floatIntensity={0.05}>
        <group position={[0.7, 0.1, 0]}>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.08, 0.12, 0.44, 8]} />
            <meshStandardMaterial color="#5d321f" />
          </mesh>
          <mesh position={[0, 0.52, 0]} rotation={[0.4, 0, 0.2]}>
            <coneGeometry args={[0.32, 0.7, 5]} />
            <meshStandardMaterial color="#1f6f55" />
          </mesh>
        </group>
      </Float>
    </group>
  );
}

function LanternParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, index) => ({
        x: (index % 8) - 3.5,
        y: 0.2 + (index % 5) * 0.18,
        z: -2 - (index % 4) * 0.8,
        speed: 0.2 + index * 0.01
      })),
    []
  );

  return (
    <group>
      {particles.map((particle, index) => (
        <Float key={index} speed={particle.speed} rotationIntensity={0.05} floatIntensity={0.3}>
          <mesh position={[particle.x, particle.y, particle.z]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color="#f6c56f" emissive="#f6c56f" emissiveIntensity={0.8} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function Scene() {
  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 0.25, 3.9]} fov={48} />
      <color attach="background" args={["#120d0a"]} />
      <ambientLight intensity={1.3} />
      <directionalLight position={[2, 4, 3]} intensity={1.6} color="#f6c56f" />
      <pointLight position={[2, 0.2, -2]} intensity={1.2} color="#46d3c8" />
      <Dunes />
      <Oasis />
      <CamelSilhouette />
      <LanternParticles />
      <Html center position={[0, -0.92, -3.35]} className="pointer-events-none">
        <div className="h-px w-[52vw] max-w-3xl bg-gradient-to-r from-transparent via-cyan-200/30 to-transparent blur-[1px]" />
      </Html>
    </>
  );
}

export function DesertBackdrop() {
  const reducedMotion = useReducedMotion();
  const lowPower = useLowPowerMode();

  if (reducedMotion || lowPower) {
    return (
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_42%_16%,rgba(246,197,111,0.22),transparent_32rem),radial-gradient(circle_at_70%_44%,rgba(70,211,200,0.12),transparent_24rem),linear-gradient(180deg,#160d12,#2a160b_60%,#100b08)]" />
        <div className="absolute bottom-0 h-1/2 w-full bg-[radial-gradient(120%_78%_at_50%_100%,rgba(138,84,43,0.76),transparent_60%)]" />
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 opacity-90">
      <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} performance={{ min: 0.5 }}>
        <Scene />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-stone-950/20 via-stone-950/30 to-stone-950/86" />
    </div>
  );
}
