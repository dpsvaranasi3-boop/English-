import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  woodFloorTexture, wallTexture, blackboardTexture, posterTexture, clockTexture, skyTexture,
} from './textures';
import type { GraphicsQuality } from '../game/store';

const ROOM_W = 14; // x: -7..7
const ROOM_D = 16; // z: -8..8
const ROOM_H = 3.6;

function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/* ───────────────────────── Desk & chair ───────────────────────── */
function StudentDesk({ position, rotation = 0, bagColor }: { position: [number, number, number]; rotation?: number; bagColor?: string }) {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a5a33', roughness: 0.62, metalness: 0.05 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a2c20', roughness: 0.8 }), []);
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* desk top */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow material={wood}>
        <boxGeometry args={[1.15, 0.05, 0.6]} />
      </mesh>
      {/* front panel */}
      <mesh position={[0, 0.55, -0.26]} castShadow receiveShadow material={wood}>
        <boxGeometry args={[1.1, 0.34, 0.04]} />
      </mesh>
      {/* legs */}
      {[[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.36, z]} castShadow material={dark}>
          <boxGeometry args={[0.05, 0.72, 0.05]} />
        </mesh>
      ))}
      {/* chair */}
      <group position={[0, 0, 0.62]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow material={wood}>
          <boxGeometry args={[0.46, 0.05, 0.44]} />
        </mesh>
        <mesh position={[0, 0.7, -0.2]} castShadow material={wood}>
          <boxGeometry args={[0.46, 0.42, 0.05]} />
        </mesh>
        {[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]} castShadow material={dark}>
            <boxGeometry args={[0.04, 0.44, 0.04]} />
          </mesh>
        ))}
      </group>
      {/* books & stationery */}
      <mesh position={[-0.32, 0.79, -0.05]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.24, 0.05, 0.3]} />
        <meshStandardMaterial color={bagColor ?? '#1e3a8a'} roughness={0.7} />
      </mesh>
      <mesh position={[0.3, 0.775, 0.06]} rotation={[0, -0.35, 0]} castShadow>
        <boxGeometry args={[0.2, 0.025, 0.26]} />
        <meshStandardMaterial color="#7f1d1d" roughness={0.7} />
      </mesh>
      {bagColor && (
        <group position={[0.72, 0, -0.1]} rotation={[0, 0.5, 0]}>
          <mesh position={[0, 0.26, 0]} castShadow>
            <boxGeometry args={[0.3, 0.4, 0.16]} />
            <meshStandardMaterial color={bagColor} roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.44, 0.04]} castShadow>
            <boxGeometry args={[0.22, 0.1, 0.1]} />
            <meshStandardMaterial color="#111827" roughness={0.9} />
          </mesh>
        </group>
      )}
    </group>
  );
}

/* ───────────────────────── Ceiling fan ───────────────────────── */
function CeilingFan({ position, speed = 1 }: { position: [number, number, number]; speed?: number }) {
  const spin = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (spin.current) spin.current.rotation.y += dt * 7 * speed;
  });
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#5b6472', roughness: 0.4, metalness: 0.6 }), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.18, 0]} material={metal}>
        <cylinderGeometry args={[0.02, 0.02, 0.36, 8]} />
      </mesh>
      <group ref={spin} position={[0, 0, 0]}>
        <mesh castShadow material={metal}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 12]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            position={[Math.cos((i / 3) * Math.PI * 2) * 0.38, -0.02, Math.sin((i / 3) * Math.PI * 2) * 0.38]}
            rotation={[0.08, (i / 3) * Math.PI * 2, 0]}
            castShadow
            material={metal}
          >
            <boxGeometry args={[0.7, 0.015, 0.14]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ───────────────────────── Window with sunlight ───────────────────────── */
function Window({ z }: { z: number }) {
  const sky = useMemo(() => skyTexture(), []);
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: '#f5efe2', roughness: 0.55 }), []);
  return (
    <group position={[ROOM_W / 2 - 0.02, 1.75, z]} rotation={[0, -Math.PI / 2, 0]}>
      {/* outside sky */}
      <mesh position={[0, 0, -0.06]}>
        <planeGeometry args={[2.3, 1.9]} />
        <meshBasicMaterial map={sky} toneMapped={false} />
      </mesh>
      {/* glass */}
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.3, 1.9]} />
        <meshStandardMaterial color="#eaf6ff" transparent opacity={0.24} roughness={0.05} metalness={0.1} emissive="#bfe3ff" emissiveIntensity={0.35} />
      </mesh>
      {/* frame */}
      <mesh position={[0, 1.0, 0.03]} material={frame}>
        <boxGeometry args={[2.5, 0.09, 0.07]} />
      </mesh>
      <mesh position={[0, -1.0, 0.03]} material={frame}>
        <boxGeometry args={[2.5, 0.09, 0.07]} />
      </mesh>
      <mesh position={[-1.22, 0, 0.03]} material={frame}>
        <boxGeometry args={[0.09, 2.05, 0.07]} />
      </mesh>
      <mesh position={[1.22, 0, 0.03]} material={frame}>
        <boxGeometry args={[0.09, 2.05, 0.07]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={frame}>
        <boxGeometry args={[0.06, 2.0, 0.06]} />
      </mesh>
      <mesh position={[0, 0, 0.03]} material={frame}>
        <boxGeometry args={[2.4, 0.06, 0.06]} />
      </mesh>
      {/* sill */}
      <mesh position={[0, -1.08, 0.1]} castShadow material={frame}>
        <boxGeometry args={[2.6, 0.06, 0.24]} />
      </mesh>
    </group>
  );
}

/* ───────────────────────── Curtain (gently swaying) ───────────────────────── */
const CURTAIN_BASE_X = ROOM_W / 2 - 0.14;

function Curtain({ z, side }: { z: number; side: 1 | -1 }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.elapsedTime;
      ref.current.rotation.y = Math.sin(t * 0.8 + z) * 0.06 * side;
      // Sway around the curtain's base position — never overwrite it.
      ref.current.position.x = CURTAIN_BASE_X + Math.sin(t * 0.8 + z) * 0.03 * side;
    }
  });
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3f5d8f', roughness: 0.9, side: THREE.DoubleSide }),
    [],
  );
  return (
    <mesh ref={ref} position={[CURTAIN_BASE_X, 1.78, z + side * 1.25]} rotation={[0, -Math.PI / 2, 0]} castShadow material={mat}>
      <planeGeometry args={[0.66, 2.3, 6, 1]} />
    </mesh>
  );
}

/* ───────────────────────── Volumetric light shafts ───────────────────────── */
function LightShafts({ quality }: { quality: GraphicsQuality }) {
  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (group.current) {
      const t = clock.elapsedTime;
      group.current.children.forEach((c, i) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (m) m.opacity = 0.05 + Math.sin(t * 0.6 + i * 1.7) * 0.018;
      });
    }
  });
  const count = quality === 'low' ? 0 : quality === 'medium' ? 2 : 3;
  if (count === 0) return null;
  const shafts = [-4, 0, 4].slice(0, count);
  return (
    <group ref={group}>
      {shafts.map((z, i) => (
        <mesh key={i} position={[4.4, 1.5, z]} rotation={[0, 0, Math.PI / 5]}>
          <planeGeometry args={[4.6, 2.2]} />
          <meshBasicMaterial
            color="#ffe9bd"
            transparent
            opacity={0.06}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ───────────────────────── Floating dust motes ───────────────────────── */
function DustParticles({ quality }: { quality: GraphicsQuality }) {
  const count = quality === 'low' ? 60 : quality === 'medium' ? 160 : quality === 'high' ? 320 : 520;
  const ref = useRef<THREE.Points>(null);
  const { positions, speeds } = useMemo(() => {
    const rand = seededRandom(42);
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.3) * ROOM_W;
      positions[i * 3 + 1] = 0.3 + rand() * 3;
      positions[i * 3 + 2] = (rand() - 0.5) * ROOM_D;
      speeds[i * 2] = 0.02 + rand() * 0.05;
      speeds[i * 2 + 1] = rand() * Math.PI * 2;
    }
    return { positions, speeds };
  }, [count]);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += Math.sin(t * speeds[i * 2] * 8 + speeds[i * 2 + 1]) * 0.0012;
      arr[i * 3] += Math.cos(t * speeds[i * 2] * 6 + speeds[i * 2 + 1]) * 0.0011;
      if (arr[i * 3 + 1] > 3.5) arr[i * 3 + 1] = 0.2;
      if (arr[i * 3] > ROOM_W / 2) arr[i * 3] = -ROOM_W / 2;
    }
    pos.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.022} color="#ffe9c4" transparent opacity={0.5} depthWrite={false} sizeAttenuation blending={THREE.AdditiveBlending} toneMapped={false} />
    </points>
  );
}

/* ───────────────────────── Wall clock with real time ───────────────────────── */
function WallClock({ position, rotation }: { position: [number, number, number]; rotation: [number, number, number] }) {
  const tex = useMemo(() => clockTexture(), []);
  const hourRef = useRef<THREE.Mesh>(null);
  const minRef = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const now = new Date();
    const m = now.getMinutes() + now.getSeconds() / 60;
    const h = (now.getHours() % 12) + m / 60;
    if (minRef.current) minRef.current.rotation.z = -(m / 60) * Math.PI * 2;
    if (hourRef.current) hourRef.current.rotation.z = -(h / 12) * Math.PI * 2;
  });
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <circleGeometry args={[0.3, 40]} />
        <meshStandardMaterial map={tex} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <ringGeometry args={[0.29, 0.32, 40]} />
        <meshStandardMaterial color="#1c1f26" roughness={0.5} />
      </mesh>
      <mesh ref={hourRef} position={[0, 0, 0.016]}>
        <boxGeometry args={[0.02, 0.14, 0.006]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh ref={minRef} position={[0, 0, 0.02]}>
        <boxGeometry args={[0.014, 0.22, 0.006]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
}

/* ───────────────────────── Main classroom ───────────────────────── */
export function Classroom({ quality }: { quality: GraphicsQuality }) {
  const floorTex = useMemo(() => woodFloorTexture(), []);
  const wallTex = useMemo(() => wallTexture(), []);
  const boardTex = useMemo(() => blackboardTexture(), []);
  const posterWords = useMemo(() => posterTexture('words'), []);
  const posterQuote = useMemo(() => posterTexture('quote'), []);
  const posterGrammar = useMemo(() => posterTexture('grammar'), []);

  const deskRows = [-2.4, -0.9, 0.6, 2.1];
  const deskCols = [-2.7, 0, 2.7];
  const bagColors = ['#1e3a8a', '#7f1d1d', '#14532d', '#4c1d95', '#9a3412', '#0f766e'];

  const shadowMap = quality === 'low' ? 0 : quality === 'medium' ? 1024 : quality === 'high' ? 2048 : 4096;

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial map={floorTex} roughness={0.75} metalness={0.02} />
      </mesh>

      {/* Ceiling */}
      <mesh position={[0, ROOM_H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial color="#f4efe4" roughness={0.95} />
      </mesh>

      {/* Walls (with wainscot band) */}
      {[
        { pos: [0, ROOM_H / 2, -ROOM_D / 2] as [number, number, number], rot: [0, 0, 0] as [number, number, number] },
        { pos: [0, ROOM_H / 2, ROOM_D / 2] as [number, number, number], rot: [0, Math.PI, 0] as [number, number, number] },
        { pos: [-ROOM_W / 2, ROOM_H / 2, 0] as [number, number, number], rot: [0, Math.PI / 2, 0] as [number, number, number] },
        { pos: [ROOM_W / 2, ROOM_H / 2, 0] as [number, number, number], rot: [0, -Math.PI / 2, 0] as [number, number, number] },
      ].map((w, i) => (
        <mesh key={i} position={w.pos} rotation={w.rot} receiveShadow>
          <planeGeometry args={[i < 2 ? ROOM_W : ROOM_D, ROOM_H]} />
          <meshStandardMaterial map={wallTex} roughness={0.92} />
        </mesh>
      ))}
      {/* wainscot bands on front/back/left walls */}
      <mesh position={[0, 0.5, -ROOM_D / 2 + 0.01]}>
        <planeGeometry args={[ROOM_W, 1]} />
        <meshStandardMaterial color="#8b6b47" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.5, ROOM_D / 2 - 0.01]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[ROOM_W, 1]} />
        <meshStandardMaterial color="#8b6b47" roughness={0.85} />
      </mesh>
      <mesh position={[-ROOM_W / 2 + 0.01, 0.5, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM_D, 1]} />
        <meshStandardMaterial color="#8b6b47" roughness={0.85} />
      </mesh>

      {/* Blackboard */}
      <group position={[0, 1.75, -ROOM_D / 2 + 0.06]}>
        <mesh castShadow>
          <boxGeometry args={[5.2, 1.9, 0.08]} />
          <meshStandardMaterial color="#5b4632" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[4.9, 1.65]} />
          <meshStandardMaterial map={boardTex} roughness={0.85} />
        </mesh>
        {/* chalk tray */}
        <mesh position={[0, -1.0, 0.09]} castShadow>
          <boxGeometry args={[5.0, 0.07, 0.16]} />
          <meshStandardMaterial color="#5b4632" roughness={0.6} />
        </mesh>
        <mesh position={[-1.6, -0.94, 0.1]} rotation={[0, 0, 0.1]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
          <meshStandardMaterial color="#fdfbf5" emissive="#ffffff" emissiveIntensity={0.15} />
        </mesh>
        <mesh position={[-1.3, -0.94, 0.1]} rotation={[0, 0, -0.15]} castShadow>
          <cylinderGeometry args={[0.015, 0.015, 0.16, 8]} />
          <meshStandardMaterial color="#f0d78c" emissive="#f0d78c" emissiveIntensity={0.1} />
        </mesh>
        <mesh position={[1.9, -0.94, 0.1]} castShadow>
          <boxGeometry args={[0.22, 0.09, 0.1]} />
          <meshStandardMaterial color="#3f2d1d" roughness={0.9} />
        </mesh>
      </group>

      {/* Teacher's desk */}
      <group position={[0.4, 0, -4.6]}>
        <mesh position={[0, 0.76, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.06, 0.9]} />
          <meshStandardMaterial color="#7a4f2b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.44, -0.38]} castShadow>
          <boxGeometry args={[1.9, 0.6, 0.05]} />
          <meshStandardMaterial color="#6b4423" roughness={0.6} />
        </mesh>
        {[[-0.92, -0.38], [0.92, -0.38], [-0.92, 0.38], [0.92, 0.38]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.37, z]} castShadow>
            <boxGeometry args={[0.07, 0.74, 0.07]} />
            <meshStandardMaterial color="#3a2c20" roughness={0.75} />
          </mesh>
        ))}
        {/* desk items */}
        <mesh position={[-0.7, 0.82, 0.1]} rotation={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.34, 0.06, 0.26]} />
          <meshStandardMaterial color="#7f1d1d" roughness={0.7} />
        </mesh>
        <mesh position={[-0.66, 0.87, 0.08]} rotation={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.3, 0.05, 0.22]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.7} />
        </mesh>
        <mesh position={[0.75, 0.82, 0.05]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 0.14, 20]} />
          <meshStandardMaterial color="#fdfbf5" roughness={0.35} />
        </mesh>
        <mesh position={[0.4, 0.81, -0.15]} rotation={[0, -0.4, 0]} castShadow>
          <boxGeometry args={[0.44, 0.03, 0.3]} />
          <meshStandardMaterial color="#f5efe2" roughness={0.85} />
        </mesh>
      </group>

      {/* Student desks */}
      {deskRows.map((z, r) =>
        deskCols.map((x, c) => (
          <StudentDesk
            key={`${r}-${c}`}
            position={[x + (r % 2 === 1 ? 0.15 : 0), 0, z]}
            rotation={(seededRandom(r * 7 + c * 13)() - 0.5) * 0.08}
            bagColor={(r + c) % 2 === 0 ? bagColors[(r * 3 + c) % bagColors.length] : undefined}
          />
        )),
      )}

      {/* Windows + curtains on the right wall */}
      <Window z={-4.4} />
      <Window z={0} />
      <Window z={4.4} />
      <Curtain z={-4.4} side={1} />
      <Curtain z={-4.4} side={-1} />
      <Curtain z={0} side={1} />
      <Curtain z={0} side={-1} />
      <Curtain z={4.4} side={1} />
      <Curtain z={4.4} side={-1} />

      {/* Door on left wall */}
      <group position={[-ROOM_W / 2 + 0.03, 0, -5.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[1.1, 2.1, 0.07]} />
          <meshStandardMaterial color="#6b4423" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.55, 0.05]}>
          <planeGeometry args={[0.7, 0.5]} />
          <meshStandardMaterial color="#dcecff" transparent opacity={0.55} emissive="#bfe3ff" emissiveIntensity={0.3} />
        </mesh>
        <mesh position={[0.4, 1.0, 0.06]} castShadow>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color="#c99a3b" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Posters */}
      <mesh position={[-ROOM_W / 2 + 0.04, 2.0, -2.2]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <planeGeometry args={[1.1, 1.4]} />
        <meshStandardMaterial map={posterWords} roughness={0.8} />
      </mesh>
      <mesh position={[-ROOM_W / 2 + 0.04, 2.0, 0.6]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <planeGeometry args={[1.1, 1.4]} />
        <meshStandardMaterial map={posterQuote} roughness={0.8} />
      </mesh>
      <mesh position={[-ROOM_W / 2 + 0.04, 2.0, 3.4]} rotation={[0, Math.PI / 2, 0]} castShadow>
        <planeGeometry args={[1.1, 1.4]} />
        <meshStandardMaterial map={posterGrammar} roughness={0.8} />
      </mesh>

      {/* Clock above blackboard */}
      <WallClock position={[3.6, 2.85, -ROOM_D / 2 + 0.1]} rotation={[0, 0, 0]} />

      {/* Ceiling fans */}
      <CeilingFan position={[-2.5, ROOM_H - 0.4, -2]} speed={1} />
      <CeilingFan position={[2.5, ROOM_H - 0.4, -2]} speed={1.1} />
      <CeilingFan position={[0, ROOM_H - 0.4, 3]} speed={0.95} />

      {/* Lighting */}
      <ambientLight intensity={0.35} />
      <hemisphereLight args={['#dfeaff', '#6b5236', 0.5]} />
      <directionalLight
        position={[9, 6.5, 2.5]}
        intensity={quality === 'low' ? 1.4 : 2.1}
        color="#fff1d6"
        castShadow={quality !== 'low'}
        shadow-mapSize-width={shadowMap || 1024}
        shadow-mapSize-height={shadowMap || 1024}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-6, 4, 6]} intensity={0.35} color="#cfe0ff" />
      {/* warm key light on the teacher */}
      <spotLight
        position={[1.6, 3.1, -2.6]}
        angle={0.55}
        penumbra={0.6}
        intensity={quality === 'low' ? 12 : 20}
        distance={9}
        color="#ffe6bd"
        castShadow={false}
      />
      <pointLight position={[-3, 2.6, 2]} intensity={4} distance={10} color="#ffdfae" />

      {/* Atmospheric elements */}
      <LightShafts quality={quality} />
      <DustParticles key={`dust-${quality}`} quality={quality} />
    </group>
  );
}
