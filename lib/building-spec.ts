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

export type BuildingSpec = typeof buildingSpec;
