import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useGame } from '../game/store';

/**
 * Cinematic camera: wide establishing shot, medium shot of the teacher,
 * and a close-up when questions are asked — all smoothly damped, with a
 * subtle handheld drift for a filmic feel.
 */

type Shot = 'establishing' | 'medium' | 'closeup';

const SHOTS: Record<Shot, { pos: THREE.Vector3; look: THREE.Vector3 }> = {
  establishing: {
    pos: new THREE.Vector3(-2.6, 2.5, 6.4),
    look: new THREE.Vector3(0.3, 1.3, -4.5),
  },
  medium: {
    pos: new THREE.Vector3(0.95, 1.62, -1.4),
    look: new THREE.Vector3(0.4, 1.32, -5.3),
  },
  closeup: {
    pos: new THREE.Vector3(0.62, 1.5, -3.2),
    look: new THREE.Vector3(0.4, 1.35, -5.4),
  },
};

export function CameraRig() {
  const shot = useGame((s) => s.cameraShot);
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0.3, 1.3, -4.5));
  const pointer = useRef({ x: 0, y: 0 });

  useFrame(({ clock }, dt) => {
    const target = SHOTS[shot] ?? SHOTS.medium;
    const t = clock.elapsedTime;

    // Slight parallax from pointer (desktop only, subtle)
    const px = pointer.current.x * 0.12;
    const py = pointer.current.y * 0.06;

    // Handheld drift
    const driftX = Math.sin(t * 0.42) * 0.045 + Math.sin(t * 0.93) * 0.018;
    const driftY = Math.cos(t * 0.55) * 0.03 + Math.sin(t * 1.21) * 0.01;

    const desired = new THREE.Vector3(
      target.pos.x + driftX + px,
      target.pos.y + driftY + py,
      target.pos.z,
    );

    camera.position.lerp(desired, 1 - Math.pow(0.0018, dt)); // smooth exponential damp
    lookTarget.current.lerp(target.look, 1 - Math.pow(0.0012, dt));
    camera.lookAt(lookTarget.current);
  });

  useFrame((state) => {
    pointer.current.x = THREE.MathUtils.damp(pointer.current.x, state.pointer.x, 2, 1 / 60);
    pointer.current.y = THREE.MathUtils.damp(pointer.current.y, state.pointer.y, 2, 1 / 60);
  });

  return null;
}
