'use client';

import { Html, Line } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { buildingMeasurements, buildingSpec } from '@/lib/building-spec';

export type CameraView = 'front' | 'left' | 'right' | 'entry';

type Point3 = [number, number, number];

type DimensionLineProps = {
  anchors: [Point3, Point3];
  offset: Point3;
  tick: Point3;
  label: string;
  secondary?: boolean;
};

const DIMENSION_COLOR = '#f3b83f';

function addPoint(point: Point3, offset: Point3): Point3 {
  return [point[0] + offset[0], point[1] + offset[1], point[2] + offset[2]];
}

function scalePoint(point: Point3, scale: number): Point3 {
  return [point[0] * scale, point[1] * scale, point[2] * scale];
}

function midpoint(start: Point3, end: Point3): Point3 {
  return [
    (start[0] + end[0]) / 2,
    (start[1] + end[1]) / 2,
    (start[2] + end[2]) / 2,
  ];
}

function hasLength(vector: Point3) {
  return Math.abs(vector[0]) + Math.abs(vector[1]) + Math.abs(vector[2]) > 0;
}

function formatDimension(label: string, value: number) {
  return `${label} ≈${value.toFixed(1)} m`;
}

function DimensionLine({
  anchors,
  offset,
  tick,
  label,
  secondary = false,
}: DimensionLineProps) {
  const dimensionStart = addPoint(anchors[0], offset);
  const dimensionEnd = addPoint(anchors[1], offset);
  const halfTick = scalePoint(tick, 0.5);
  const negativeHalfTick = scalePoint(tick, -0.5);

  return (
    <group renderOrder={30}>
      {hasLength(offset) && (
        <>
          <Line
            points={[anchors[0], dimensionStart]}
            color={DIMENSION_COLOR}
            lineWidth={0.85}
            transparent
            opacity={0.66}
            depthTest={false}
            renderOrder={30}
          />
          <Line
            points={[anchors[1], dimensionEnd]}
            color={DIMENSION_COLOR}
            lineWidth={0.85}
            transparent
            opacity={0.66}
            depthTest={false}
            renderOrder={30}
          />
        </>
      )}

      <Line
        points={[dimensionStart, dimensionEnd]}
        color={DIMENSION_COLOR}
        lineWidth={secondary ? 1.15 : 1.65}
        transparent
        opacity={secondary ? 0.84 : 0.98}
        depthTest={false}
        renderOrder={31}
      />
      <Line
        points={[
          addPoint(dimensionStart, negativeHalfTick),
          addPoint(dimensionStart, halfTick),
        ]}
        color={DIMENSION_COLOR}
        lineWidth={1.5}
        depthTest={false}
        renderOrder={31}
      />
      <Line
        points={[
          addPoint(dimensionEnd, negativeHalfTick),
          addPoint(dimensionEnd, halfTick),
        ]}
        color={DIMENSION_COLOR}
        lineWidth={1.5}
        depthTest={false}
        renderOrder={31}
      />

      <Html
        position={midpoint(dimensionStart, dimensionEnd)}
        center
        zIndexRange={[40, 30]}
        style={{ pointerEvents: 'none' }}
      >
        <span
          className={`dimension-label${secondary ? ' dimension-label-secondary' : ''}`}
          aria-hidden="true"
        >
          {label}
        </span>
      </Html>
    </group>
  );
}

function FrontDimensions({ compact }: { compact: boolean }) {
  const { dimensions, curvedGlass, facade, foyer } = buildingSpec;
  const glassBottom = curvedGlass.centerY - curvedGlass.height / 2;
  const glassTop = curvedGlass.centerY + curvedGlass.height / 2;
  const glassFrontZ =
    curvedGlass.centerZ + curvedGlass.radius * curvedGlass.depthScale + 0.5;
  const bodyHeightX = compact ? 7.2 : dimensions.width / 2 - 1.8;
  const signHeightX = compact ? -7.2 : dimensions.width / 2 - 6.2;

  return (
    <group>
      <DimensionLine
        anchors={[
          [-dimensions.width / 2, 0.35, foyer.sideFrontZ],
          [dimensions.width / 2, 0.35, foyer.sideFrontZ],
        ]}
        offset={[0, 0, 2.5]}
        tick={[0, 0.85, 0]}
        label={formatDimension('总宽', buildingMeasurements.width)}
      />
      <DimensionLine
        anchors={[
          [bodyHeightX, 0, dimensions.depth / 2 + 1.1],
          [bodyHeightX, dimensions.roofHeight, dimensions.depth / 2 + 1.1],
        ]}
        offset={[0, 0, 0]}
        tick={[0.8, 0, 0]}
        label={formatDimension('主体高', buildingMeasurements.roofHeight)}
      />
      <DimensionLine
        anchors={[
          [signHeightX, 0, dimensions.depth / 2 + 1.1],
          [signHeightX, dimensions.signTop, dimensions.depth / 2 + 1.1],
        ]}
        offset={[0, 0, 0]}
        tick={[0.8, 0, 0]}
        label={formatDimension('字架最高', buildingMeasurements.signTop)}
      />
      <DimensionLine
        anchors={[
          [-curvedGlass.radius, glassTop + 0.4, glassFrontZ],
          [curvedGlass.radius, glassTop + 0.4, glassFrontZ],
        ]}
        offset={[0, 0, 0.75]}
        tick={[0, 0.62, 0]}
        label={formatDimension(
          '弧形玻璃宽',
          buildingMeasurements.curvedGlassWidth,
        )}
        secondary
      />

      {!compact && (
        <>
          <DimensionLine
            anchors={[
              [curvedGlass.radius, glassBottom, glassFrontZ],
              [curvedGlass.radius, glassTop, glassFrontZ],
            ]}
            offset={[1.55, 0, 0]}
            tick={[0.6, 0, 0]}
            label={formatDimension(
              '弧形玻璃高',
              buildingMeasurements.curvedGlassHeight,
            )}
            secondary
          />
          <DimensionLine
            anchors={[
              [
                -dimensions.width / 2 + 1.8,
                facade.bandBaseY,
                dimensions.depth / 2 + 1.1,
              ],
              [
                -dimensions.width / 2 + 1.8,
                facade.bandBaseY + facade.floorPitch,
                dimensions.depth / 2 + 1.1,
              ],
            ]}
            offset={[0, 0, 0]}
            tick={[0.62, 0, 0]}
            label={formatDimension(
              '标准层节奏',
              buildingMeasurements.floorPitch,
            )}
            secondary
          />
        </>
      )}
    </group>
  );
}

function SideDimensions({ side, compact }: { side: -1 | 1; compact: boolean }) {
  const { dimensions, foyer } = buildingSpec;
  const sideX = side * (dimensions.width / 2 + 0.25);
  const inward = (distance: number): Point3 => [-side * distance, 0, 0];

  return (
    <group>
      <DimensionLine
        anchors={[
          [sideX, 0.35, -dimensions.depth / 2],
          [sideX, 0.35, foyer.sideFrontZ],
        ]}
        offset={inward(6)}
        tick={[0, 0.82, 0]}
        label={formatDimension('含门庭总进深', buildingMeasurements.totalDepth)}
      />
      {!compact && (
        <DimensionLine
          anchors={[
            [sideX, dimensions.roofHeight - 2, -dimensions.depth / 2],
            [sideX, dimensions.roofHeight - 2, dimensions.depth / 2],
          ]}
          offset={inward(3.7)}
          tick={[0, 0.72, 0]}
          label={formatDimension('主体进深', buildingMeasurements.bodyDepth)}
          secondary
        />
      )}
      <DimensionLine
        anchors={[
          [sideX, foyer.height + 0.35, dimensions.depth / 2],
          [sideX, foyer.height + 0.35, foyer.sideFrontZ],
        ]}
        offset={inward(8.3)}
        tick={[0, 0.65, 0]}
        label={formatDimension(
          '门庭最大突出',
          buildingMeasurements.foyerMaxProjection,
        )}
        secondary
      />
    </group>
  );
}

function EntryDimensions() {
  const { dimensions, foyer } = buildingSpec;

  return (
    <group>
      <DimensionLine
        anchors={[
          [-foyer.doorWidth / 2, 0.78, foyer.centerFrontZ + 0.45],
          [foyer.doorWidth / 2, 0.78, foyer.centerFrontZ + 0.45],
        ]}
        offset={[0, 0, 1.3]}
        tick={[0, 0.68, 0]}
        label={formatDimension('门宽', buildingMeasurements.doorWidth)}
      />
      <DimensionLine
        anchors={[
          [foyer.doorWidth / 2, 0, foyer.centerFrontZ + 0.5],
          [foyer.doorWidth / 2, foyer.height, foyer.centerFrontZ + 0.5],
        ]}
        offset={[1.35, 0, 0]}
        tick={[0.6, 0, 0]}
        label={formatDimension('门庭高', buildingMeasurements.foyerHeight)}
      />
      <DimensionLine
        anchors={[
          [
            -buildingSpec.curvedGlass.radius,
            foyer.height + 0.65,
            dimensions.depth / 2 + 2.2,
          ],
          [
            buildingSpec.curvedGlass.radius,
            foyer.height + 0.65,
            dimensions.depth / 2 + 2.2,
          ],
        ]}
        offset={[0, 0, 0.6]}
        tick={[0, 0.52, 0]}
        label={formatDimension(
          '上部玻璃宽',
          buildingMeasurements.curvedGlassWidth,
        )}
        secondary
      />
    </group>
  );
}

export function DimensionOverlay({
  visible,
  view,
}: {
  visible: boolean;
  view: CameraView;
}) {
  const compact = useThree((state) => state.size.width < 720);

  if (!visible) return null;

  if (view === 'front') return <FrontDimensions compact={compact} />;
  if (view === 'entry') return <EntryDimensions />;

  return <SideDimensions side={view === 'left' ? -1 : 1} compact={compact} />;
}
