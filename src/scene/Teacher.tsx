import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGame } from '../game/store';

/**
 * Mrs. Anushree Agrawal — a fully procedural, fictional 3D teacher character.
 * Sitting posture, breathing idle, natural blinking, lip-sync while speaking,
 * and mood-based gestures (happy / sad / thinking / speaking).
 */

const TEACHER_POS: [number, number, number] = [0.4, 0, -5.4];

const SKIN = '#c1875a';
const SKIN_DARK = '#a9714a';
const SAREE = '#8e1f2f';
const SAREE_DARK = '#6d1624';
const GOLD = '#d9a441';
const HAIR = '#17110f';

export function Teacher() {
  const mood = useGame((s) => s.teacherMood);
  const cameraShot = useGame((s) => s.cameraShot);

  const root = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const leftShoulder = useRef<THREE.Group>(null);
  const rightShoulder = useRef<THREE.Group>(null);
  const leftElbow = useRef<THREE.Group>(null);
  const rightElbow = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const leftEye = useRef<THREE.Group>(null);
  const rightEye = useRef<THREE.Group>(null);
  const browL = useRef<THREE.Mesh>(null);
  const browR = useRef<THREE.Mesh>(null);

  const blink = useRef({ next: 2.5, until: 0 });
  const gesturePhase = useRef(0);

  const mats = useMemo(() => {
    return {
      skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.62 }),
      skinDark: new THREE.MeshStandardMaterial({ color: SKIN_DARK, roughness: 0.66 }),
      saree: new THREE.MeshStandardMaterial({ color: SAREE, roughness: 0.55 }),
      sareeDark: new THREE.MeshStandardMaterial({ color: SAREE_DARK, roughness: 0.6, side: THREE.DoubleSide }),
      gold: new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.3, metalness: 0.7 }),
      hair: new THREE.MeshStandardMaterial({ color: HAIR, roughness: 0.42 }),
      white: new THREE.MeshStandardMaterial({ color: '#f7f3ea', roughness: 0.35 }),
      iris: new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.25 }),
      lip: new THREE.MeshStandardMaterial({ color: '#9c3340', roughness: 0.5 }),
      bindi: new THREE.MeshStandardMaterial({ color: '#c22a2a', roughness: 0.4 }),
    };
  }, []);

  useFrame(({ clock, camera }, dt) => {
    const t = clock.elapsedTime;
    const speaking = mood === 'speaking';

    // ── Breathing + idle sway ──
    if (torso.current) {
      const breathe = Math.sin(t * 1.6) * 0.008;
      torso.current.position.y = 0.52 + breathe;
      const sway = Math.sin(t * 0.7) * 0.02;
      torso.current.rotation.z = sway * 0.4;
      const leanTarget = mood === 'sad' ? 0.12 : mood === 'happy' ? -0.02 : 0.06;
      torso.current.rotation.x = THREE.MathUtils.damp(torso.current.rotation.x, leanTarget, 4, dt);
    }

    // ── Head: look toward camera + expression tilt ──
    if (head.current && root.current) {
      const world = new THREE.Vector3();
      root.current.getWorldPosition(world);
      const yaw = Math.atan2(camera.position.x - world.x, camera.position.z - world.z);
      const yawTarget = THREE.MathUtils.clamp(yaw * 0.55, -0.55, 0.55);
      const nod = speaking ? Math.sin(t * 6) * 0.03 : Math.sin(t * 1.1) * 0.02;
      const tiltTarget = mood === 'sad' ? 0.16 : mood === 'happy' ? -0.06 : 0;
      head.current.rotation.y = THREE.MathUtils.damp(head.current.rotation.y, yawTarget, 3.2, dt);
      head.current.rotation.x = THREE.MathUtils.damp(head.current.rotation.x, tiltTarget + nod, 5, dt);
      head.current.rotation.z = THREE.MathUtils.damp(
        head.current.rotation.z,
        mood === 'sad' ? 0.07 : Math.sin(t * 0.9) * 0.015,
        4,
        dt,
      );
      // Close-up shots get a slightly more attentive head
      void cameraShot;
    }

    // ── Blinking ──
    const now = t;
    if (now > blink.current.next) {
      blink.current.until = now + 0.13;
      blink.current.next = now + 2.2 + Math.random() * 3.4;
    }
    const blinking = now < blink.current.until;
    const eyeScale = blinking ? 0.08 : 1;
    if (leftEye.current) leftEye.current.scale.y = THREE.MathUtils.damp(leftEye.current.scale.y, eyeScale, 30, dt);
    if (rightEye.current) rightEye.current.scale.y = THREE.MathUtils.damp(rightEye.current.scale.y, eyeScale, 30, dt);

    // ── Lip-sync ──
    if (mouth.current) {
      let targetY = 1;
      let targetX = 1;
      if (speaking) {
        const s = Math.abs(Math.sin(t * 11.3) * 0.6 + Math.sin(t * 6.1) * 0.4);
        targetY = 1 + s * 2.6;
        targetX = 1 - s * 0.18;
      } else if (mood === 'happy') {
        targetX = 1.55;
        targetY = 0.7;
      } else if (mood === 'sad') {
        targetX = 1.25;
        targetY = 0.55;
      }
      mouth.current.scale.y = THREE.MathUtils.damp(mouth.current.scale.y, targetY, 16, dt);
      mouth.current.scale.x = THREE.MathUtils.damp(mouth.current.scale.x, targetX, 16, dt);
    }

    // ── Eyebrows per mood ──
    if (browL.current && browR.current) {
      const raise = mood === 'happy' ? 0.03 : mood === 'sad' ? -0.01 : 0;
      const sadTilt = mood === 'sad' ? 0.22 : 0;
      browL.current.position.y = THREE.MathUtils.damp(browL.current.position.y, 0.055 + raise, 8, dt);
      browR.current.position.y = THREE.MathUtils.damp(browR.current.position.y, 0.055 + raise, 8, dt);
      browL.current.rotation.z = THREE.MathUtils.damp(browL.current.rotation.z, 0.08 + sadTilt, 8, dt);
      browR.current.rotation.z = THREE.MathUtils.damp(browR.current.rotation.z, -0.08 - sadTilt, 8, dt);
    }

    // ── Gestures ──
    gesturePhase.current += dt;
    const g = gesturePhase.current;

    // Rest pose targets
    let lSh = 1.15, rSh = 1.15, lEl = 0.19, rEl = 0.19;
    let lShZ = 0.16, rShZ = -0.16;

    if (speaking) {
      // Right hand gestures with the speech rhythm; left hand stays relaxed
      const gest = Math.sin(g * 2.4) * 0.5 + 0.5;
      rSh = 1.02 + gest * 0.4;
      rEl = 0.35 + gest * 0.75;
      rShZ = -0.3 - gest * 0.15;
      lSh = 1.12 + Math.sin(g * 1.3) * 0.06;
      lEl = 0.22;
    } else if (mood === 'happy') {
      // Open, welcoming palms
      rSh = 0.95 + Math.sin(g * 2) * 0.05;
      lSh = 0.95 + Math.sin(g * 2 + 0.4) * 0.05;
      rEl = 0.7; lEl = 0.7;
      rShZ = -0.5; lShZ = 0.5;
    } else if (mood === 'sad') {
      rSh = 1.05; lSh = 1.05;
      rEl = 0.05; lEl = 0.05;
      rShZ = -0.1; lShZ = 0.1;
    } else if (mood === 'thinking') {
      rSh = 1.35; rEl = 0.95; rShZ = -0.4;
      lSh = 1.15; lEl = 0.2;
    }

    if (rightShoulder.current)
      rightShoulder.current.rotation.x = THREE.MathUtils.damp(rightShoulder.current.rotation.x, rSh, 6, dt);
    if (leftShoulder.current)
      leftShoulder.current.rotation.x = THREE.MathUtils.damp(leftShoulder.current.rotation.x, lSh, 6, dt);
    if (rightShoulder.current)
      rightShoulder.current.rotation.z = THREE.MathUtils.damp(rightShoulder.current.rotation.z, rShZ, 6, dt);
    if (leftShoulder.current)
      leftShoulder.current.rotation.z = THREE.MathUtils.damp(leftShoulder.current.rotation.z, lShZ, 6, dt);
    if (rightElbow.current)
      rightElbow.current.rotation.x = THREE.MathUtils.damp(rightElbow.current.rotation.x, rEl, 7, dt);
    if (leftElbow.current)
      leftElbow.current.rotation.x = THREE.MathUtils.damp(leftElbow.current.rotation.x, lEl, 7, dt);
  });

  return (
    <group ref={root} position={TEACHER_POS}>
      {/* ── Chair ── */}
      <group>
        <mesh position={[0, 0.45, -0.04]} castShadow receiveShadow>
          <boxGeometry args={[0.52, 0.06, 0.5]} />
          <meshStandardMaterial color="#4a3826" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.78, -0.27]} castShadow>
          <boxGeometry args={[0.5, 0.6, 0.06]} />
          <meshStandardMaterial color="#4a3826" roughness={0.7} />
        </mesh>
        {[[-0.22, -0.22], [0.22, -0.22], [-0.22, 0.2], [0.22, 0.2]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.22, z]} castShadow>
            <boxGeometry args={[0.05, 0.44, 0.05]} />
            <meshStandardMaterial color="#33261a" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* ── Body ── */}
      <group ref={torso} position={[0, 0.52, 0]} rotation={[0.06, 0, 0]}>
        {/* Seated lap / lower saree drape */}
        <mesh position={[0, -0.02, 0.16]} castShadow receiveShadow material={mats.sareeDark}>
          <boxGeometry args={[0.4, 0.16, 0.44]} />
        </mesh>

        {/* Torso (saree blouse + drape) */}
        <mesh position={[0, 0.24, 0]} castShadow material={mats.saree}>
          <capsuleGeometry args={[0.155, 0.24, 6, 16]} />
        </mesh>
        {/* Waist gold band */}
        <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow material={mats.gold}>
          <torusGeometry args={[0.158, 0.014, 8, 24]} />
        </mesh>
        {/* Pallu (saree drape over left shoulder) */}
        <mesh position={[-0.07, 0.26, 0.11]} rotation={[0.12, 0.12, 0.42]} material={mats.sareeDark}>
          <planeGeometry args={[0.17, 0.5]} />
        </mesh>
        <mesh position={[-0.1, 0.1, 0.13]} rotation={[0.1, 0.1, 0.3]} material={mats.sareeDark}>
          <planeGeometry args={[0.2, 0.24]} />
        </mesh>

        {/* Neck */}
        <mesh position={[0, 0.44, 0.01]} material={mats.skin}>
          <cylinderGeometry args={[0.052, 0.06, 0.1, 16]} />
        </mesh>

        {/* Shoulders / arms */}
        <group ref={leftShoulder} position={[0.17, 0.4, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow material={mats.saree}>
            <capsuleGeometry args={[0.052, 0.16, 4, 12]} />
          </mesh>
          <group ref={leftElbow} position={[0, -0.27, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow material={mats.skin}>
              <capsuleGeometry args={[0.043, 0.15, 4, 12]} />
            </mesh>
            {/* bangles */}
            <mesh position={[0, -0.19, 0]} material={mats.gold}>
              <torusGeometry args={[0.043, 0.008, 8, 20]} />
            </mesh>
            <mesh position={[0, -0.25, 0]} castShadow material={mats.skin}>
              <sphereGeometry args={[0.05, 14, 14]} />
            </mesh>
          </group>
        </group>
        <group ref={rightShoulder} position={[-0.17, 0.4, 0]}>
          <mesh position={[0, -0.13, 0]} castShadow material={mats.saree}>
            <capsuleGeometry args={[0.052, 0.16, 4, 12]} />
          </mesh>
          <group ref={rightElbow} position={[0, -0.27, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow material={mats.skin}>
              <capsuleGeometry args={[0.043, 0.15, 4, 12]} />
            </mesh>
            <mesh position={[0, -0.19, 0]} material={mats.gold}>
              <torusGeometry args={[0.043, 0.008, 8, 20]} />
            </mesh>
            <mesh position={[0, -0.25, 0]} castShadow material={mats.skin}>
              <sphereGeometry args={[0.05, 14, 14]} />
            </mesh>
          </group>
        </group>

        {/* ── Head ── */}
        <group ref={head} position={[0, 0.58, 0.005]}>
          {/* skull */}
          <mesh castShadow material={mats.skin} scale={[1, 1.06, 0.97]}>
            <sphereGeometry args={[0.115, 28, 24]} />
          </mesh>
          {/* ears */}
          <mesh position={[0.112, 0.005, 0]} material={mats.skin}>
            <sphereGeometry args={[0.026, 12, 12]} />
          </mesh>
          <mesh position={[-0.112, 0.005, 0]} material={mats.skin}>
            <sphereGeometry args={[0.026, 12, 12]} />
          </mesh>
          {/* hair cap */}
          <mesh position={[0, 0.012, -0.006]} scale={[1.045, 1.06, 1.05]} material={mats.hair}>
            <sphereGeometry args={[0.115, 24, 20, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          </mesh>
          {/* hair sides + back */}
          <mesh position={[0, -0.02, -0.03]} scale={[1.06, 1.0, 1.06]} material={mats.hair}>
            <sphereGeometry args={[0.113, 24, 20, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58]} />
          </mesh>
          {/* centre-parted fringe hint */}
          <mesh position={[0, 0.075, 0.075]} rotation={[0.7, 0, 0]} material={mats.hair}>
            <torusGeometry args={[0.06, 0.02, 8, 20, Math.PI]} />
          </mesh>
          {/* bun */}
          <mesh position={[0, -0.02, -0.125]} castShadow material={mats.hair}>
            <sphereGeometry args={[0.058, 18, 18]} />
          </mesh>
          {/* bindi */}
          <mesh position={[0, 0.055, 0.106]} material={mats.bindi}>
            <sphereGeometry args={[0.011, 12, 12]} />
          </mesh>

          {/* eyebrows */}
          <mesh ref={browL} position={[0.045, 0.055, 0.098]} rotation={[0, 0, 0.08]} material={mats.hair}>
            <boxGeometry args={[0.045, 0.009, 0.01]} />
          </mesh>
          <mesh ref={browR} position={[-0.045, 0.055, 0.098]} rotation={[0, 0, -0.08]} material={mats.hair}>
            <boxGeometry args={[0.045, 0.009, 0.01]} />
          </mesh>

          {/* eyes */}
          <group ref={leftEye} position={[0.046, 0.022, 0.093]}>
            <mesh material={mats.white} scale={[1, 0.72, 0.55]}>
              <sphereGeometry args={[0.024, 16, 16]} />
            </mesh>
            <mesh position={[0, 0, 0.012]} material={mats.iris} scale={[1, 1, 0.5]}>
              <sphereGeometry args={[0.012, 14, 14]} />
            </mesh>
            <mesh position={[0.004, 0.004, 0.017]} material={mats.white}>
              <sphereGeometry args={[0.0035, 8, 8]} />
            </mesh>
          </group>
          <group ref={rightEye} position={[-0.046, 0.022, 0.093]}>
            <mesh material={mats.white} scale={[1, 0.72, 0.55]}>
              <sphereGeometry args={[0.024, 16, 16]} />
            </mesh>
            <mesh position={[0, 0, 0.012]} material={mats.iris} scale={[1, 1, 0.5]}>
              <sphereGeometry args={[0.012, 14, 14]} />
            </mesh>
            <mesh position={[0.004, 0.004, 0.017]} material={mats.white}>
              <sphereGeometry args={[0.0035, 8, 8]} />
            </mesh>
          </group>

          {/* nose */}
          <mesh position={[0, -0.008, 0.112]} scale={[0.7, 1, 1]} material={mats.skinDark}>
            <sphereGeometry args={[0.02, 14, 14]} />
          </mesh>

          {/* mouth (lip-sync target) */}
          <mesh ref={mouth} position={[0, -0.052, 0.1]} material={mats.lip}>
            <boxGeometry args={[0.052, 0.013, 0.012]} />
          </mesh>

          {/* earrings */}
          <mesh position={[0.115, -0.02, 0.015]} material={mats.gold}>
            <sphereGeometry args={[0.014, 10, 10]} />
          </mesh>
          <mesh position={[-0.115, -0.02, 0.015]} material={mats.gold}>
            <sphereGeometry args={[0.014, 10, 10]} />
          </mesh>

          {/* simple necklace */}
          <mesh position={[0, -0.115, 0.045]} rotation={[1.2, 0, 0]} material={mats.gold}>
            <torusGeometry args={[0.07, 0.007, 8, 24, Math.PI]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
