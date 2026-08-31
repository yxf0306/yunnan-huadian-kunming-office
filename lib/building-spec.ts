export const buildingSpec = {
  name: '云南华电昆明发电有限公司办公楼',
  company: '云南华电昆明发电有限公司',
  entranceLabel: '办公楼',
  slogans: ['创新奋进', '奋勇争先'] as const,
  dimensions: {
    width: 50,
    depth: 18,
    roofHeight: 18,
    signTop: 21,
    floors: 5,
  },
  facade: {
    floorBaseY: 2.2,
    floorPitch: 3.32,
    bandBaseY: 4,
  },
  curvedGlass: {
    radius: 8.45,
    height: 10.25,
    centerY: 11.1,
    centerZ: 9.06,
    depthScale: 0.25,
    openingWidth: 17.5,
  },
  foyer: {
    height: 6,
    rearZ: 8.65,
    centerFrontZ: 11.45,
    sideFrontZ: 13.25,
    segments: 32,
    doorWidth: 12.8,
  },
  colors: {
    stone: '#d8d7d2',
    stoneDark: '#aaa9a4',
    aluminum: '#c7ced0',
    glass: '#79a7b4',
    glassDark: '#244b59',
    steel: '#5e6c72',
    brand: '#154e9a',
  },
} as const;

const bodyFrontZ = buildingSpec.dimensions.depth / 2;

export const buildingMeasurements = {
  width: buildingSpec.dimensions.width,
  bodyDepth: buildingSpec.dimensions.depth,
  totalDepth:
    buildingSpec.dimensions.depth +
    (buildingSpec.foyer.sideFrontZ - bodyFrontZ),
  roofHeight: buildingSpec.dimensions.roofHeight,
  signTop: buildingSpec.dimensions.signTop,
  foyerHeight: buildingSpec.foyer.height,
  foyerMaxProjection: buildingSpec.foyer.sideFrontZ - bodyFrontZ,
  foyerCenterProjection: buildingSpec.foyer.centerFrontZ - bodyFrontZ,
  doorWidth: buildingSpec.foyer.doorWidth,
  curvedGlassWidth: buildingSpec.curvedGlass.radius * 2,
  curvedGlassHeight: buildingSpec.curvedGlass.height,
  floorPitch: buildingSpec.facade.floorPitch,
} as const;

export type BuildingSpec = typeof buildingSpec;
