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
  rotation?: [number, number, number];
};

function Box({
  position,
  size,
  color,
  roughness = 0.72,
  metalness = 0.05,
  rotation = [0, 0, 0],
}: BoxProps) {
  return (
    <mesh position={position} rotation={rotation} castShadow receiveShadow>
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
  rotation = [0, 0, 0],
}: {
  text: string;
  position: [number, number, number];
  width: number;
  height: number;
  color?: string;
  rotation?: [number, number, number];
}) {
  const texture = useMemo(
    () => makeLabelTexture(text, color, text.length > 6 ? 3072 : 1024, 256),
    [text, color],
  );

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <mesh position={position} rotation={rotation} renderOrder={5}>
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
  const { radius, centerZ, depthScale } = buildingSpec.curvedGlass;

  return (
    <mesh
      position={[0, y, centerZ + 0.02]}
      scale={[1, 1, depthScale]}
      castShadow
    >
      <cylinderGeometry
        args={[
          radius + 0.1,
          radius + 0.1,
          0.34,
          48,
          1,
          true,
          -Math.PI / 2,
          Math.PI,
        ]}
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
  const { radius, height, centerY, centerZ, depthScale } =
    buildingSpec.curvedGlass;

  return (
    <group>
      <mesh
        position={[0, centerY, centerZ]}
        scale={[1, 1, depthScale]}
        castShadow
      >
        <cylinderGeometry
          args={[radius, radius, height, 56, 3, true, -Math.PI / 2, Math.PI]}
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
        const z =
          centerZ + 0.02 + Math.sqrt(radius * radius - x * x) * depthScale;
        return (
          <Box
            key={x}
            position={[x, centerY, z + 0.02]}
            size={[0.09, height - 0.2, 0.09]}
            color={buildingSpec.colors.aluminum}
            roughness={0.28}
            metalness={0.78}
          />
        );
      })}
    </group>
  );
}

function foyerFrontZ(x: number) {
  const { centerFrontZ, sideFrontZ } = buildingSpec.foyer;
  const halfWidth = buildingSpec.dimensions.width / 2;
  const normalized = Math.abs(x) / halfWidth;
  return centerFrontZ + (sideFrontZ - centerFrontZ) * normalized * normalized;
}

function foyerTangentRotation(x: number) {
  const { centerFrontZ, sideFrontZ } = buildingSpec.foyer;
  const halfWidth = buildingSpec.dimensions.width / 2;
  const slope = (2 * (sideFrontZ - centerFrontZ) * x) / (halfWidth * halfWidth);
  return -Math.atan(slope);
}

function FoyerSlab({ y, height }: { y: number; height: number }) {
  const geometry = useMemo(() => {
    const { width } = buildingSpec.dimensions;
    const { rearZ, segments } = buildingSpec.foyer;
    const halfWidth = width / 2;
    const shape = new THREE.Shape();

    shape.moveTo(-halfWidth, -rearZ);
    shape.lineTo(halfWidth, -rearZ);
    shape.lineTo(halfWidth, -foyerFrontZ(halfWidth));
    for (let index = segments - 1; index >= 0; index -= 1) {
      const x = -halfWidth + (width * index) / segments;
      shape.lineTo(x, -foyerFrontZ(x));
    }
    shape.closePath();

    const result = new THREE.ExtrudeGeometry(shape, {
      depth: height,
      bevelEnabled: false,
      curveSegments: segments,
    });
    result.rotateX(-Math.PI / 2);
    result.computeVertexNormals();
    return result;
  }, [height]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh position={[0, y, 0]} geometry={geometry} castShadow receiveShadow>
      <meshStandardMaterial
        color={buildingSpec.colors.stone}
        roughness={0.72}
        metalness={0.08}
      />
    </mesh>
  );
}

function CurvedFoyerStrip({
  y,
  height,
  depth,
  color,
  roughness = 0.64,
  metalness = 0.08,
}: {
  y: number;
  height: number;
  depth: number;
  color: string;
  roughness?: number;
  metalness?: number;
}) {
  const { width } = buildingSpec.dimensions;
  const { segments } = buildingSpec.foyer;
  const halfWidth = width / 2;

  return (
    <group>
      {Array.from({ length: segments }, (_, index) => {
        const x1 = -halfWidth + (width * index) / segments;
        const x2 = -halfWidth + (width * (index + 1)) / segments;
        const z1 = foyerFrontZ(x1);
        const z2 = foyerFrontZ(x2);
        const dx = x2 - x1;
        const dz = z2 - z1;
        const length = Math.sqrt(dx * dx + dz * dz) + 0.05;
        const rotation = -Math.atan2(dz, dx);

        return (
          <Box
            key={`${y}-${index}`}
            position={[(x1 + x2) / 2, y, (z1 + z2) / 2]}
            size={[length, height, depth]}
            rotation={[0, rotation, 0]}
            color={color}
            roughness={roughness}
            metalness={metalness}
          />
        );
      })}
    </group>
  );
}

function Foyer() {
  const { width } = buildingSpec.dimensions;
  const { centerFrontZ, doorWidth } = buildingSpec.foyer;
  const posts = [-25, -20, -15, -10, -6.8, 6.8, 10, 15, 20, 25];
  const doors = [-4.8, -2.4, 0, 2.4, 4.8];

  return (
    <group>
      <FoyerSlab y={0.04} height={0.32} />
      <FoyerSlab y={5.72} height={0.36} />

      <CurvedFoyerStrip
        y={2.72}
        height={4.72}
        depth={0.18}
        color={buildingSpec.colors.glassDark}
        roughness={0.2}
        metalness={0.16}
      />
      <CurvedFoyerStrip
        y={5.3}
        height={0.84}
        depth={0.34}
        color={buildingSpec.colors.stone}
        roughness={0.76}
      />
      <CurvedFoyerStrip
        y={0.42}
        height={0.56}
        depth={0.4}
        color={buildingSpec.colors.stoneDark}
        roughness={0.82}
      />

      {posts.map((x) => (
        <Box
          key={x}
          position={[x, 2.92, foyerFrontZ(x) + 0.05]}
          size={[0.42, 5.2, 0.42]}
          rotation={[0, foyerTangentRotation(x), 0]}
          color={buildingSpec.colors.stone}
          roughness={0.8}
        />
      ))}

      <Box
        position={[0, 2.55, centerFrontZ + 0.13]}
        size={[doorWidth, 4.2, 0.2]}
        color="#183c48"
        roughness={0.15}
        metalness={0.2}
      />
      <Box
        position={[0, 4.72, centerFrontZ + 0.25]}
        size={[doorWidth, 1.02, 0.24]}
        color={buildingSpec.colors.glassDark}
        roughness={0.18}
        metalness={0.18}
      />
      {doors.map((x) => (
        <Box
          key={x}
          position={[x, 2.36, centerFrontZ + 0.28]}
          size={[0.09, 3.78, 0.08]}
          color={buildingSpec.colors.aluminum}
          roughness={0.25}
          metalness={0.8}
        />
      ))}
      {[-5.9, -3.6, -1.2, 1.2, 3.6, 5.9].map((x) => (
        <Box
          key={x}
          position={[x, 2.36, centerFrontZ + 0.3]}
          size={[0.08, 3.78, 0.1]}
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
        position={[0, 4.76, centerFrontZ + 0.39]}
        width={5.4}
        height={0.85}
      />

      <Box
        position={[-width / 2, 2.9, 10.95]}
        size={[0.45, 5.8, 4.45]}
        color={buildingSpec.colors.stone}
      />
      <Box
        position={[width / 2, 2.9, 10.95]}
        size={[0.45, 5.8, 4.45]}
        color={buildingSpec.colors.stone}
      />
    </group>
  );
}

function Landscaping() {
  return (
    <group>
      <Box
        position={[-18.2, 0.5, 14.35]}
        size={[13.5, 0.9, 1.6]}
        color="#466448"
        roughness={0.95}
      />
      <Box
        position={[18.2, 0.5, 14.35]}
        size={[13.5, 0.9, 1.6]}
        color="#466448"
        roughness={0.95}
      />
      {[-22, -18, -14, 14, 18, 22].map((x) => (
        <mesh key={x} position={[x, 1.05, 14.15]} castShadow>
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
    const windowYs = Array.from(
      { length: buildingSpec.dimensions.floors },
      (_, index) =>
        buildingSpec.facade.floorBaseY + buildingSpec.facade.floorPitch * index,
    );
    const pilasters = [
      -24.5, -20.7, -16.9, -13.1, -9.3, 9.3, 13.1, 16.9, 20.7, 24.5,
    ];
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
          size={[buildingSpec.curvedGlass.openingWidth, 11.1, 0.2]}
          color="#365866"
          roughness={0.22}
          metalness={0.12}
        />

        {wingWindowXs.flatMap((x) =>
          windowYs.map((y) => <Window key={`${x}-${y}`} x={x} y={y} />),
        )}

        {[-25.1, 25.1].flatMap((x) =>
          sideWindowZs.flatMap((z) =>
            windowYs
              .slice(0, 4)
              .map((y) => (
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

        {Array.from(
          { length: buildingSpec.dimensions.floors },
          (_, index) =>
            buildingSpec.facade.bandBaseY +
            buildingSpec.facade.floorPitch * index,
        ).flatMap((y) =>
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
        <Foyer />
        <Landscaping />

        <FacadeLabel
          text={buildingSpec.slogans[0]}
          position={[-17.2, 6.75, 11.85]}
          width={9.2}
          height={1.15}
        />
        <FacadeLabel
          text={buildingSpec.slogans[1]}
          position={[17.2, 6.75, 11.85]}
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
