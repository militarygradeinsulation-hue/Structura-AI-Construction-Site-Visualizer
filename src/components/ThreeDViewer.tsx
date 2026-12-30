import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment, ContactShadows } from '@react-three/drei';
import { ConstructionElement } from '../types';

interface ThreeDViewerProps {
  elements: ConstructionElement[];
}

export function ThreeDViewer({ elements }: ThreeDViewerProps) {
  // Convert bbox [ymin, xmin, ymax, xmax] (0-1000) to 3D coordinates.
  const SCALE = 0.02; // Scale factor to make the model a reasonable size in the 3D viewport
  const WALL_HEIGHT = 2.5; 
  const WALL_THICKNESS = 0.1;

  const walls = useMemo(() => {
    const generatedWalls: any[] = [];
    const rooms = elements.filter(e => e.type === 'room' || e.type === 'exterior');

    rooms.forEach((room) => {
      if (!room.bbox) return;
      const [ymin, xmin, ymax, xmax] = room.bbox;

      const w = (xmax - xmin) * SCALE;
      const d = (ymax - ymin) * SCALE;
      
      // Center the model around 0,0
      const cx = ((xmin + xmax) / 2) * SCALE - 10;
      const cz = ((ymin + ymax) / 2) * SCALE - 10;

      const color = room.type === 'exterior' ? '#94a3b8' : '#e2e8f0';
      const height = room.type === 'exterior' ? 0.2 : WALL_HEIGHT; // Exterior might just be a pad or boundary
      const yPos = height / 2;

      if (room.type === 'exterior') {
         // Just a floor pad for the exterior
         generatedWalls.push({ position: [cx, 0.1, cz], args: [w, 0.2, d], color: '#cbd5e1', isPad: true });
      } else {
        // Top wall
        generatedWalls.push({ position: [cx, yPos, cz - d / 2], args: [w + WALL_THICKNESS, height, WALL_THICKNESS], color });
        // Bottom wall
        generatedWalls.push({ position: [cx, yPos, cz + d / 2], args: [w + WALL_THICKNESS, height, WALL_THICKNESS], color });
        // Left wall
        generatedWalls.push({ position: [cx - w / 2, yPos, cz], args: [WALL_THICKNESS, height, d + WALL_THICKNESS], color });
        // Right wall
        generatedWalls.push({ position: [cx + w / 2, yPos, cz], args: [WALL_THICKNESS, height, d + WALL_THICKNESS], color });
      }
    });

    return generatedWalls;
  }, [elements]);

  return (
    <Canvas camera={{ position: [0, 15, 20], fov: 45 }} className="w-full h-full bg-sky-100 rounded-lg">
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow shadow-mapSize={[2048, 2048]} />
      <Environment preset="city" />
      <Sky sunPosition={[100, 20, 100]} turbidity={0.1} rayleigh={0.1} />
      
      {/* Grass/Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#86efac" />
      </mesh>

      {/* Walls */}
      {walls.map((wall, idx) => (
        <mesh key={idx} position={wall.position as any} castShadow={!wall.isPad} receiveShadow>
          <boxGeometry args={wall.args as any} />
          <meshStandardMaterial color={wall.color} roughness={0.7} />
        </mesh>
      ))}

      <ContactShadows resolution={1024} scale={50} blur={2} opacity={0.4} far={10} color="#000000" />
      <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
    </Canvas>
  );
}
