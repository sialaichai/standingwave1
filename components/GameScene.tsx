
import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Stars, Sky, Environment, Float, Text, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { WaveTopic } from '../types';

interface TargetProps {
  position: [number, number, number];
  topic: WaveTopic;
  onHit: (topic: WaveTopic) => void;
}

const Target: React.FC<TargetProps> = ({ position, topic, onHit }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(true);

  useFrame((state) => {
    if (!active) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.y += 0.015;
    meshRef.current.position.y = position[1] + Math.sin(time * 2 + position[0]) * 0.3;
  });

  if (!active) return null;

  const getTargetColor = () => {
    if (hovered) return "#00ffff";
    switch(topic) {
      case WaveTopic.STRINGS: return "#ff00ff";
      case WaveTopic.SOUND: return "#00ff00";
      case WaveTopic.MICROWAVES: return "#ffff00";
      default: return "#3366ff";
    }
  };

  return (
    // @ts-ignore
    <group position={position}>
      <Float speed={3} rotationIntensity={1.5} floatIntensity={1.5}>
        {/* @ts-ignore */}
        <mesh
          ref={meshRef}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
          onClick={(e) => {
            e.stopPropagation();
            setActive(false);
            onHit(topic);
          }}
        >
          {/* @ts-ignore */}
          {topic === WaveTopic.STRINGS && <octahedronGeometry args={[1.2, 0]} />}
          {/* @ts-ignore */}
          {topic === WaveTopic.SOUND && <sphereGeometry args={[1, 32, 32]} />}
          {/* @ts-ignore */}
          {topic === WaveTopic.MICROWAVES && <boxGeometry args={[1.5, 1.5, 1.5]} />}
          {/* @ts-ignore */}
          {topic === WaveTopic.SUPERPOSITION && <torusKnotGeometry args={[0.8, 0.3, 128, 16]} />}
          
          {/* @ts-ignore */}
          <meshStandardMaterial 
            color={getTargetColor()} 
            emissive={getTargetColor()}
            emissiveIntensity={hovered ? 10 : 4}
            metalness={1}
            roughness={0}
          />
        {/* @ts-ignore */}
        </mesh>
      </Float>
      <Suspense fallback={null}>
        <Text
          position={[0, -2, 0]}
          fontSize={0.5}
          color="white"
          font="https://fonts.gstatic.com/s/orbitron/v11/yMJR5CKzNoEgaAk417xSpg.woff"
        >
          {topic}
        </Text>
      </Suspense>
    {/* @ts-ignore */}
    </group>
  );
};

const Weapon: React.FC = () => {
  const meshRef = useRef<THREE.Group>(null!);
  const { camera } = useThree();

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.copy(camera.position);
      meshRef.current.rotation.copy(camera.rotation);
      meshRef.current.translateZ(-1.2);
      meshRef.current.translateX(0.6);
      meshRef.current.translateY(-0.5);
    }
  });

  return (
    // @ts-ignore
    <group ref={meshRef}>
      {/* @ts-ignore */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        {/* @ts-ignore */}
        <cylinderGeometry args={[0.05, 0.08, 1.0, 16]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#333" metalness={1} roughness={0.1} emissive="#00ffff" emissiveIntensity={0.2} />
      {/* @ts-ignore */}
      </mesh>
    {/* @ts-ignore */}
    </group>
  );
};

interface GameSceneProps {
  onHitTarget: (topic: WaveTopic) => void;
}

const GameScene: React.FC<GameSceneProps> = ({ onHitTarget }) => {
  const [targets, setTargets] = useState<{id: number, pos: [number, number, number], topic: WaveTopic}[]>([]);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const topics = [WaveTopic.STRINGS, WaveTopic.SOUND, WaveTopic.MICROWAVES, WaveTopic.SUPERPOSITION];
    // Spawning targets in a ring around the starting area for immediate visibility
    const newTargets = Array.from({ length: 24 }).map((_, i) => {
      const angle = (i / 24) * Math.PI * 2;
      const radius = 15 + Math.random() * 30;
      return {
        id: i,
        pos: [
          Math.cos(angle) * radius,
          2 + Math.random() * 8,
          Math.sin(angle) * radius
        ] as [number, number, number],
        topic: topics[i % topics.length]
      };
    });
    setTargets(newTargets);
  }, []);

  return (
    <div className="w-full h-full relative">
      {!isLocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-30 cursor-pointer" onClick={() => setIsLocked(true)}>
          <div className="text-center p-12 border-4 border-cyan-500 rounded-3xl bg-black/90 backdrop-blur-xl animate-pulse shadow-[0_0_100px_rgba(6,182,212,0.3)]">
            <h2 className="text-4xl font-orbitron text-cyan-400 mb-4 font-black">INTERFACE READY</h2>
            <p className="text-slate-200 text-xl font-orbitron tracking-widest uppercase">CLICK TO ENGAGE CONTROLS</p>
            <div className="mt-8 flex justify-center gap-8 text-cyan-600 font-bold">
               <span>WASD: MOVE</span>
               <span>MOUSE: AIM</span>
               <span>CLICK: FIRE</span>
            </div>
          </div>
        </div>
      )}

      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 5, 25]} fov={75} />
        
        {/* Stronger ambient light to ensure nothing is pure black */}
        {/* @ts-ignore */}
        <ambientLight intensity={2.0} />
        {/* @ts-ignore */}
        <pointLight position={[0, 20, 0]} intensity={3} color="#ffffff" />
        
        <PointerLockControls selector="#root" onLock={() => setIsLocked(true)} onUnlock={() => setIsLocked(false)} />
        
        <Weapon />

        <group>
          {targets.map((t) => (
            <Target key={t.id} position={t.pos} topic={t.topic} onHit={onHitTarget} />
          ))}

          {/* Floor grid for depth perception */}
          {/* @ts-ignore */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.1, 0]}>
            {/* @ts-ignore */}
            <planeGeometry args={[500, 500]} />
            {/* @ts-ignore */}
            <meshStandardMaterial color="#050505" />
          {/* @ts-ignore */}
          </mesh>
          {/* @ts-ignore */}
          <gridHelper args={[500, 100, 0x00ffff, 0x111111]} position={[0, 0, 0]} />
        </group>

        <Suspense fallback={null}>
          <Sky sunPosition={[100, 20, 100]} />
          <Stars radius={150} depth={50} count={7000} factor={4} saturation={0} fade speed={2} />
          <Environment preset="night" />
          <ContactShadows opacity={0.8} scale={100} blur={2} far={20} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default GameScene;
