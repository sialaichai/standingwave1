
import React, { useRef, useState, useEffect, Suspense, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Stars, Sky, Environment, Float, Text, ContactShadows, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { WaveTopic } from '../types';

interface TargetProps {
  position: [number, number, number];
  topic: WaveTopic;
  onHit: (topic: WaveTopic) => void;
  seed: number;
}

const Target: React.FC<TargetProps> = ({ position, topic, onHit, seed }) => {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);
  const [active, setActive] = useState(true);

  // Pre-calculate movement parameters based on seed for unique "random" feel per target
  const movementParams = useMemo(() => ({
    speedX: 0.5 + Math.random() * 0.5,
    speedY: 0.4 + Math.random() * 0.6,
    speedZ: 0.3 + Math.random() * 0.4,
    ampX: 1.5 + Math.random() * 2,
    ampY: 1.0 + Math.random() * 1.5,
    ampZ: 1.5 + Math.random() * 2,
    phaseX: seed * 7.7,
    phaseY: seed * 3.3,
    phaseZ: seed * 1.1,
  }), [seed]);

  useFrame((state) => {
    if (!active || !groupRef.current) return;
    const time = state.clock.getElapsedTime();
    
    // Smooth wandering movement using trigonometry
    groupRef.current.position.x = position[0] + Math.sin(time * movementParams.speedX + movementParams.phaseX) * movementParams.ampX;
    groupRef.current.position.y = position[1] + Math.sin(time * movementParams.speedY + movementParams.phaseY) * movementParams.ampY;
    groupRef.current.position.z = position[2] + Math.cos(time * movementParams.speedZ + movementParams.phaseZ) * movementParams.ampZ;

    // Rotation
    if (meshRef.current) {
        meshRef.current.rotation.y += 0.02;
        meshRef.current.rotation.x += 0.01;
    }
  });

  if (!active) return null;

  const getTargetColor = () => {
    if (hovered) return "#ffffff";
    switch(topic) {
      case WaveTopic.STRINGS: return "#ff00ff"; // Magenta
      case WaveTopic.SOUND: return "#00ffaa";   // Cyan-Green
      case WaveTopic.MICROWAVES: return "#ffff00"; // Yellow
      case WaveTopic.SUPERPOSITION: return "#3366ff"; // Blue
      default: return "#00ffff";
    }
  };

  return (
    // @ts-ignore
    <group ref={groupRef}>
      <Float speed={4} rotationIntensity={2} floatIntensity={2}>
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
          {topic === WaveTopic.STRINGS && <octahedronGeometry args={[1.3, 0]} />}
          {/* @ts-ignore */}
          {topic === WaveTopic.SOUND && <sphereGeometry args={[1.1, 32, 32]} />}
          {/* @ts-ignore */}
          {topic === WaveTopic.MICROWAVES && <boxGeometry args={[1.6, 1.6, 1.6]} />}
          {/* @ts-ignore */}
          {topic === WaveTopic.SUPERPOSITION && <torusKnotGeometry args={[0.9, 0.3, 128, 16]} />}
          
          {/* @ts-ignore */}
          <meshStandardMaterial 
            color={getTargetColor()} 
            emissive={getTargetColor()}
            emissiveIntensity={hovered ? 15 : 5}
            metalness={1}
            roughness={0}
          />
        {/* @ts-ignore */}
        </mesh>
      </Float>
      <Suspense fallback={null}>
        <Text
          position={[0, -2.5, 0]}
          fontSize={0.6}
          color="white"
          font="https://fonts.gstatic.com/s/orbitron/v11/yMJR5CKzNoEgaAk417xSpg.woff"
          outlineWidth={0.05}
          outlineColor="#000000"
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
      meshRef.current.translateZ(-1.4);
      meshRef.current.translateX(0.7);
      meshRef.current.translateY(-0.6);
    }
  });

  return (
    // @ts-ignore
    <group ref={meshRef}>
      {/* Barrel */}
      {/* @ts-ignore */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        {/* @ts-ignore */}
        <cylinderGeometry args={[0.06, 0.09, 1.2, 16]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#111" metalness={1} roughness={0.1} emissive="#00ffff" emissiveIntensity={0.5} />
      {/* @ts-ignore */}
      </mesh>
      {/* Sight glow */}
      {/* @ts-ignore */}
      <mesh position={[0, 0.1, 0.2]}>
        {/* @ts-ignore */}
        <boxGeometry args={[0.02, 0.05, 0.02]} />
        {/* @ts-ignore */}
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={10} />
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
  const [targets, setTargets] = useState<{id: number, pos: [number, number, number], topic: WaveTopic, seed: number}[]>([]);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    const topics = [WaveTopic.STRINGS, WaveTopic.SOUND, WaveTopic.MICROWAVES, WaveTopic.SUPERPOSITION];
    const newTargets = Array.from({ length: 30 }).map((_, i) => {
      const angle = (i / 30) * Math.PI * 2;
      const radius = 20 + Math.random() * 40;
      return {
        id: i,
        pos: [
          Math.cos(angle) * radius,
          5 + Math.random() * 10,
          Math.sin(angle) * radius
        ] as [number, number, number],
        topic: topics[i % topics.length],
        seed: Math.random() * 1000
      };
    });
    setTargets(newTargets);
  }, []);

  return (
    <div className="w-full h-full relative">
      {!isLocked && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-30 cursor-pointer" onClick={() => setIsLocked(true)}>
          <div className="text-center p-12 border-4 border-cyan-500 rounded-3xl bg-black/90 backdrop-blur-xl shadow-[0_0_100px_rgba(6,182,212,0.3)] max-w-lg">
            <h2 className="text-4xl font-orbitron text-cyan-400 mb-4 font-black tracking-tighter">INTERFACE READY</h2>
            <p className="text-slate-200 text-xl font-orbitron tracking-widest uppercase mb-8">CLICK TO ENGAGE NEURAL LINK</p>
            
            <div className="grid grid-cols-3 gap-4 text-xs font-orbitron text-cyan-700 font-bold bg-cyan-900/10 p-4 rounded-xl">
               <div className="flex flex-col gap-1 border-r border-cyan-900/30">
                 <span className="text-cyan-400">WASD</span>
                 <span>THRUST</span>
               </div>
               <div className="flex flex-col gap-1 border-r border-cyan-900/30">
                 <span className="text-cyan-400">MOUSE</span>
                 <span>RETICULE</span>
               </div>
               <div className="flex flex-col gap-1">
                 <span className="text-cyan-400">CLICK</span>
                 <span>PULSE</span>
               </div>
            </div>
          </div>
        </div>
      )}

      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 8, 30]} fov={70} />
        
        {/* Universal constant lighting */}
        {/* @ts-ignore */}
        <ambientLight intensity={1.5} />
        {/* @ts-ignore */}
        <pointLight position={[0, 50, 0]} intensity={2} color="#ffffff" />
        
        <PointerLockControls selector="#root" onLock={() => setIsLocked(true)} onUnlock={() => setIsLocked(false)} />
        
        <Weapon />

        {/* @ts-ignore */}
        <group>
          {targets.map((t) => (
            <Target key={t.id} position={t.pos} topic={t.topic} onHit={onHitTarget} seed={t.seed} />
          ))}

          {/* Floor grid */}
          {/* @ts-ignore */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, -0.5, 0]}>
            {/* @ts-ignore */}
            <planeGeometry args={[1000, 1000]} />
            {/* @ts-ignore */}
            <meshStandardMaterial color="#020202" />
          {/* @ts-ignore */}
          </mesh>
          {/* @ts-ignore */}
          <gridHelper args={[1000, 100, 0x00ffff, 0x111111]} position={[0, 0, 0]} />
        {/* @ts-ignore */}
        </group>

        <Suspense fallback={null}>
          <Sky sunPosition={[100, 10, 100]} turbidity={0.1} rayleigh={0.5} />
          <Stars radius={200} depth={60} count={10000} factor={6} saturation={0} fade speed={3} />
          <Environment preset="night" />
          <ContactShadows opacity={1} scale={150} blur={2} far={25} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default GameScene;
