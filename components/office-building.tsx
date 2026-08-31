'use client';

import { forwardRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { buildingSpec } from '@/lib/building-spec';

type BoxProps = {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  roughness?: number;
  metalness?: number;
};

function Box({
  position,
  size,
  color,
  roughness = 0.72,
  metalness = 0.05,
}: BoxProps) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        metalness={metalness}
      />
    </mesh>
  );
}

function makeLabelTexture(
  text: string,
  color: string,
  canvasWidth = 2048,
  canvasHeight = 256,
) {
  const canvas = document.createElement('canvas');
  canvas.width = canvasWidth;
  canvas.height = canvasHeight;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create label texture');

  context.clearRect(0, 0, canvasWidth, canvasHeight);
  context.fillStyle = color;
  context.font = `700 ${Math.round(canvasHeight * 0.58)}px "Microsoft YaHei", "Noto Sans SC", sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, canvasWidth / 2, canvasHeight * 0.51);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function FacadeLabel({
  text,
  position,
  width,
  height,
  color = buildingSpec.colors.brand,
}: {
  text: string;
  position: [number, number, number];
  width: number;
  height: number;
  color?: string;
}) {
  const texture = useMemo(
    () => makeLabelTexture(text, color, text.length > 6 ? 3072 : 1024, 256),
    [text, color],
  );

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position} renderOrder={5}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={texture}
        transparent
        alphaTest={0.08}
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

function Window({ x, y, z = 9.16 }: { x: number; y: number; z?: number }) {
  return (
    <group position={[x, y, z]}>
      <Box
        position={[0, 0, 0]}
        size={[2.72, 2.15, 0.16]}
        color={buildingSpec.colors.glassDark}
        roughness={0.18}
        metalness={0.22}
      />
      <Box
        position={[0, 0, 0.1]}
        size={[0.08, 2.15, 0.08]}
        color={buildingSpec.colors.aluminum}
        roughness={0.36}
        metalness={0.75}
      />
      <Box
        position={[0, 0, 0.1]}
        size={[2.72, 0.08, 0.08]}
        color={buildingSpec.colors.aluminum}
        roughness={0.36}
        metalness={0.75}
      />
    </group>
  );
}

function SideWindow({
  x,
  y,
  z,
  rotation,
}: {
  x: number;
  y: number;
  z: number;
  rotation: number;
}) {
  return (
    <mesh position={[x, y, z]} rotation={[0, rotation, 0]} castShadow>
      <boxGeometry args={[2.35, 2.05, 0.16]} />
      <meshStandardMaterial
        color={buildingSpec.colors.glassDark}
        roughness={0.2}
        metalness={0.2}
      />
    </mesh>
  );
}

function CurvedBand({ y }: { y: number }) {
  return (
    <mesh position={[0, y, 9.08]} scale={[1, 1, 0.25]} castShadow>
      <cylinderGeometry
        args={[8.55, 8.55, 0.34, 48, 1, true, -Math.PI / 2, Math.PI]}
      />
      <meshStandardMaterial
        color={buildingSpec.colors.aluminum}
        roughness={0.28}
        metalness={0.72}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function CurvedGlass() {
  const mullions = [-7.2, -5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4, 7.2];
  const radius = 8.45;

  return (
    <group>
      <mesh position={[0, 11.1, 9.06]} scale={[1, 1, 0.25]} castShadow>
        <cylinderGeometry
          args={[radius, radius, 10.25, 56, 3, true, -Math.PI / 2, Math.PI]}
        />
        <meshPhysicalMaterial
          color={buildingSpec.colors.glass}
          transparent
          opacity={0.62}
          roughness={0.12}
          metalness={0.06}
          clearcoat={0.8}
          clearcoatRoughness={0.16}
          side={THREE.DoubleSide}
        />
      </mesh>

      {[6.04, 9.43, 12.83, 16.22].map((y) => (
        <CurvedBand key={y} y={y} />
      ))}

      {mullions.map((x) => {
        const z = 9.08 + Math.sqrt(radius * radius - x * x) * 0.25;
        return (
          <Box
            key={x}
            position={[x, 11.1, z + 0.02]}
            size={[0.09, 10.05, 0.09]}
            color={buildingSpec.colors.aluminum}
            roughness={0.28}
            metalness={0.78}
          />
        );
      })}
    </group>
  );
}

function Entrance() {
  const doors = [-4.5, -1.5, 1.5, 4.5];
  return (
    <group>
      <Box
        position={[0, 2.35, 9.2]}
        size={[14.3, 4.4, 0.25]}
        color={buildingSpec.colors.glassDark}
        roughness={0.16}
        metalness={0.18}
      />
      <Box
        position={[-6.85, 2.35, 9.55]}
        size={[0.9, 4.8, 1.05]}
        color={buildingSpec.colors.stone}
      />
      <Box
        position={[6.85, 2.35, 9.55]}
        size={[0.9, 4.8, 1.05]}
        color={buildingSpec.colors.stone}
      />
      <Box
        position={[0, 4.55, 9.55]}
        size={[14.5, 0.75, 1.05]}
        color={buildingSpec.colors.stone}
      />

      {doors.map((x) => (
        <Box
          key={x}
          position={[x, 2.05, 9.49]}
          size={[0.08, 3.7, 0.08]}
          color={buildingSpec.colors.aluminum}
          roughness={0.25}
          metalness={0.8}
        />
      ))}

      <mesh position={[0, 4.65, 11.25]} rotation={[-0.06, 0, 0]} castShadow>
        <boxGeometry args={[17.2, 0.18, 4.2]} />
        <meshPhysicalMaterial
          color="#b9d5d8"
          transparent
          opacity={0.56}
          roughness={0.08}
          metalness={0.18}
          clearcoat={1}
        />
      </mesh>
      {[-7.6, -5.1, -2.6, 0, 2.6, 5.1, 7.6].map((x) => (
        <Box
          key={x}
          position={[x, 4.58, 11.15]}
          size={[0.12, 0.12, 4.05]}
          color={buildingSpec.colors.steel}
          roughness={0.2}
          metalness={0.84}
        />
      ))}

      {[0, 1, 2, 3].map((step) => (
        <Box
          key={step}
          position={[0, 0.18 + step * 0.16, 13.55 - step * 0.36]}
          size={[17.8 - step * 0.45, 0.32, 4.2 - step * 0.72]}
          color={step % 2 ? '#aaa7a1' : '#bbb8b2'}
          roughness={0.84}
        />
      ))}

      <FacadeLabel
        text={buildingSpec.entranceLabel}
        position={[0, 4.62, 10.11]}
        width={5.4}
        height={0.85}
      />
    </group>
  );
}

function Landscaping() {
  return (
    <group>
      <Box
        position={[-17, 0.5, 12.1]}
        size={[13.5, 0.9, 1.6]}
        color="#466448"
        roughness={0.95}
      />
      <Box
        position={[17, 0.5, 12.1]}
        size={[13.5, 0.9, 1.6]}
        color="#466448"
        roughness={0.95}
      />
      {[-22, -18, -14, 14, 18, 22].map((x) => (
        <mesh key={x} position={[x, 1.05, 11.6]} castShadow>
          <sphereGeometry args={[0.85, 16, 12]} />
          <meshStandardMaterial color="#557a50" roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

export const OfficeBuilding = forwardRef<THREE.Group>(
  function OfficeBuilding(_props, ref) {
    const wingWindowXs = [-22.6, -18.8, -15, -11.2, 11.2, 15, 18.8, 22.6];
    const windowYs = [2.2, 5.52, 8.84, 12.16, 15.48];
    const pilasters = [-24.5, -20.7, -16.9, -13.1, -9.3, 9.3, 13.1, 16.9, 20.7, 24.5];
    const sideWindowZs = [-6.2, -2.7, 0.8, 4.3];

    return (
      <group ref={ref} name="YunnanHuadianKunmingOffice">
        <Box
          position={[0, 9, 0]}
          size={[50, 18, 18]}
          color={buildingSpec.colors.stone}
          roughness={0.78}
        />
        <Box
          position={[0, 17.72, 0.2]}
          size={[52, 1.05, 19.2]}
          color={buildingSpec.colors.aluminum}
          roughness={0.34}
          metalness={0.56}
        />
        <Box
          position={[0, 5.8, 9.04]}
          size={[17.5, 11.1, 0.2]}
          color="#365866"
          roughness={0.22}
          metalness={0.12}
        />

        {wingWindowXs.flatMap((x) =>
          windowYs.map((y) => <Window key={`${x}-${y}`} x={x} y={y} />),
        )}

        {[-25.1, 25.1].flatMap((x) =>
          sideWindowZs.flatMap((z) =>
            windowYs.slice(0, 4).map((y) => (
              <SideWindow
                key={`${x}-${y}-${z}`}
                x={x}
                y={y}
                z={z}
                rotation={Math.PI / 2}
              />
            )),
          ),
        )}

        {pilasters.map((x) => (
          <Box
            key={x}
            position={[x, 9, 9.27]}
            size={[0.56, 17.3, 0.42]}
            color={buildingSpec.colors.stoneDark}
            roughness={0.82}
          />
        ))}

        {[4, 7.32, 10.64, 13.96, 17.2].flatMap((y) =>
          [-17.2, 17.2].map((x) => (
            <Box
              key={`${x}-${y}`}
              position={[x, y, 9.29]}
              size={[15.7, 0.42, 0.4]}
              color={buildingSpec.colors.aluminum}
              roughness={0.38}
              metalness={0.62}
            />
          )),
        )}

        <CurvedGlass />
        <Entrance />
        <Landscaping />

        <FacadeLabel
          text={buildingSpec.slogans[0]}
          position={[-17.2, 6.53, 9.56]}
          width={9.2}
          height={1.15}
        />
        <FacadeLabel
          text={buildingSpec.slogans[1]}
          position={[17.2, 6.53, 9.56]}
          width={9.2}
          height={1.15}
        />

        {[-15, -10, -5, 0, 5, 10, 15].map((x) => (
          <Box
            key={x}
            position={[x, 19.25, 9.15]}
            size={[0.08, 2.9, 0.08]}
            color={buildingSpec.colors.steel}
            roughness={0.32}
            metalness={0.78}
          />
        ))}
        <Box
          position={[0, 18.18, 9.15]}
          size={[34, 0.08, 0.08]}
          color={buildingSpec.colors.steel}
          roughness={0.32}
          metalness={0.78}
        />
        <FacadeLabel
          text={buildingSpec.company}
          position={[0, 19.8, 9.38]}
          width={33.5}
          height={2.45}
        />
      </group>
    );
  },
);
