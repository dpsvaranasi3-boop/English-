import { Suspense, Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Classroom } from './Classroom';
import { Teacher } from './Teacher';
import { CameraRig } from './CameraRig';
import type { GraphicsQuality } from '../game/store';

class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-navy-950 text-ivory-100">
          <p className="font-ui text-sm opacity-70">3D classroom could not be initialised on this device.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function qualityDpr(quality: GraphicsQuality): [number, number] {
  switch (quality) {
    case 'low':
      return [0.75, 1];
    case 'medium':
      return [1, 1.5];
    case 'high':
      return [1, 2];
    case 'ultra':
      return [1, 2.5];
  }
}

function qualityShadow(quality: GraphicsQuality): boolean {
  return quality !== 'low';
}

export function SceneRoot({ quality }: { quality: GraphicsQuality }) {
  return (
    <SceneErrorBoundary>
      <Canvas
        shadows={qualityShadow(quality)}
        dpr={qualityDpr(quality)}
        gl={{
          antialias: quality !== 'low',
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: 46, near: 0.1, far: 60, position: [-2.6, 2.5, 6.4] }}
        onCreated={({ scene, camera }) => {
          // Debug hook used by the headless smoke test.
          (window as unknown as { __em?: unknown }).__em = { scene, camera };
        }}
      >
        <color attach="background" args={['#e9e0cd']} />
        <fog attach="fog" args={['#e9e0cd', 15, 36]} />
        <Suspense fallback={null}>
          <Classroom quality={quality} />
          <Teacher />
        </Suspense>
        <CameraRig />
      </Canvas>
    </SceneErrorBoundary>
  );
}
