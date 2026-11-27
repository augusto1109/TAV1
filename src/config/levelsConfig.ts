export type UpgradeType = 'dash' | 'double_jump' | 'wall_jump';

export type SkinId = 'mask' | 'virtual' | 'frog' | 'pink';

export interface SkinMetadata {
  id: SkinId;
  name: string;
  description: string;
  accentHex: number;
}

export const SKINS_CONFIG: SkinMetadata[] = [
  {
    id: 'mask',
    name: 'ARBO-01 CARVALHO',
    description: 'Robô de carvalho ancestral com musgo e núcleo ciano',
    accentHex: 0x00f0ff,
  },
  {
    id: 'virtual',
    name: 'ARBO-02 SEQUOIA',
    description: 'Madeira avermelhada antiga com cobre oxidado e núcleo âmbar',
    accentHex: 0xffb800,
  },
  {
    id: 'frog',
    name: 'ARBO-03 SALGUEIRO',
    description: 'Madeira coberta de musgo vivo e núcleo de clorofila neon',
    accentHex: 0x39ff14,
  },
  {
    id: 'pink',
    name: 'ARBO-04 ÉBANO',
    description: 'Madeira negra fossilizada com circuitos carmesim',
    accentHex: 0xff1e56,
  },
];

export interface LevelMetadata {
  key: string;
  idNumber: number;
  act: 1 | 2 | 3;
  title: string;
  sectorName: string;
  subtitle: string;
  mapJsonPath: string;
  requiredChips: number;
  nextLevel: string | null;
  bgKey: string;
  tintFar: number;
  tintMid: number;
  parTimeGoldMs: number;
  parTimeSilverMs: number;
  unlocksUpgrade?: UpgradeType;
  baseUpgrades: UpgradeType[];
}

export const LEVELS_CONFIG: Record<string, LevelMetadata> = {
  level_01: {
    key: 'level_01',
    idNumber: 1,
    act: 1,
    title: 'Setor 01 — Raiz Sintetizada',
    sectorName: 'SETOR 01: RAIZ',
    subtitle: 'Colete 3 Chips, ative a ponte energizada e purifique o Nó.',
    mapJsonPath: 'assets/maps/level_01.json',
    requiredChips: 3,
    nextLevel: 'level_02',
    bgKey: 'bg_green',
    tintFar: 0x1a3318,
    tintMid: 0x2d5a27,
    parTimeGoldMs: 35000,
    parTimeSilverMs: 55000,
    baseUpgrades: [],
  },
  level_02: {
    key: 'level_02',
    idNumber: 2,
    act: 1,
    title: 'Setor 02 — Tronco Deslizante',
    sectorName: 'SETOR 02: TRONCO',
    subtitle: 'Domine os troncos polidos, desative os lasers e colete 5 Chips.',
    mapJsonPath: 'assets/maps/level_02.json',
    requiredChips: 5,
    nextLevel: 'level_03',
    bgKey: 'bg_brown',
    tintFar: 0x2a1a10,
    tintMid: 0x5c3a21,
    parTimeGoldMs: 45000,
    parTimeSilverMs: 70000,
    baseUpgrades: [],
  },
  level_03: {
    key: 'level_03',
    idNumber: 3,
    act: 1,
    title: 'Setor 03 — Núcleo Quântico',
    sectorName: 'SETOR 03: NÚCLEO',
    subtitle: 'UPGRADE: Desbloqueie o Dash Quântico [Tecla Q] e colete 7 Chips.',
    mapJsonPath: 'assets/maps/level_03.json',
    requiredChips: 7,
    nextLevel: 'level_04',
    bgKey: 'bg_blue',
    tintFar: 0x0d2630,
    tintMid: 0x164252,
    parTimeGoldMs: 55000,
    parTimeSilverMs: 85000,
    unlocksUpgrade: 'dash',
    baseUpgrades: [],
  },
  level_04: {
    key: 'level_04',
    idNumber: 4,
    act: 2,
    title: 'Setor 04 — Copa Impulsora',
    sectorName: 'SETOR 04: COPA',
    subtitle: 'Use Trampolins Biotecnológicos, quebre caixas e combine com o Dash.',
    mapJsonPath: 'assets/maps/level_04.json',
    requiredChips: 5,
    nextLevel: 'level_05',
    bgKey: 'bg_green',
    tintFar: 0x152e20,
    tintMid: 0x28593a,
    parTimeGoldMs: 50000,
    parTimeSilverMs: 78000,
    baseUpgrades: ['dash'],
  },
  level_05: {
    key: 'level_05',
    idNumber: 5,
    act: 2,
    title: 'Setor 05 — Serraria Corrompida',
    sectorName: 'SETOR 05: SERRARIA',
    subtitle: 'Desvie das Serras de Patrulha e atravesse Plataformas Instáveis.',
    mapJsonPath: 'assets/maps/level_05.json',
    requiredChips: 6,
    nextLevel: 'level_06',
    bgKey: 'bg_brown',
    tintFar: 0x2e1712,
    tintMid: 0x633224,
    parTimeGoldMs: 55000,
    parTimeSilverMs: 85000,
    baseUpgrades: ['dash'],
  },
  level_06: {
    key: 'level_06',
    idNumber: 6,
    act: 2,
    title: 'Setor 06 — Câmara de Propulsão',
    sectorName: 'SETOR 06: PROPULSÃO',
    subtitle: 'UPGRADE: Desbloqueie o Pulo Duplo Quântico e supere os feixes aéreos.',
    mapJsonPath: 'assets/maps/level_06.json',
    requiredChips: 6,
    nextLevel: 'level_07',
    bgKey: 'bg_purple',
    tintFar: 0x221330,
    tintMid: 0x3f2259,
    parTimeGoldMs: 58000,
    parTimeSilverMs: 88000,
    unlocksUpgrade: 'double_jump',
    baseUpgrades: ['dash'],
  },
  level_07: {
    key: 'level_07',
    idNumber: 7,
    act: 3,
    title: 'Setor 07 — Abismo Suspenso',
    sectorName: 'SETOR 07: ABISMO',
    subtitle: 'Combine Pulo Duplo + Dash sobre plataformas que despencam no vazio.',
    mapJsonPath: 'assets/maps/level_07.json',
    requiredChips: 7,
    nextLevel: 'level_08',
    bgKey: 'bg_blue',
    tintFar: 0x0c1d2e,
    tintMid: 0x193c5e,
    parTimeGoldMs: 62000,
    parTimeSilverMs: 95000,
    baseUpgrades: ['dash', 'double_jump'],
  },
  level_08: {
    key: 'level_08',
    idNumber: 8,
    act: 3,
    title: 'Setor 08 — Labirinto de Contenção',
    sectorName: 'SETOR 08: LABIRINTO',
    subtitle: 'Sincronize painéis sob pressão entre serras, caixas e troncos polidos.',
    mapJsonPath: 'assets/maps/level_08.json',
    requiredChips: 8,
    nextLevel: 'level_09',
    bgKey: 'bg_pink',
    tintFar: 0x2e1222,
    tintMid: 0x57203f,
    parTimeGoldMs: 68000,
    parTimeSilverMs: 105000,
    baseUpgrades: ['dash', 'double_jump'],
  },
  level_09: {
    key: 'level_09',
    idNumber: 9,
    act: 3,
    title: 'Setor 09 — Coração de Wooden-Core',
    sectorName: 'SETOR 09: CORAÇÃO',
    subtitle: 'UPGRADE: Garra Wall-Jump + Turbo-Dash! Escale a torre final (9 Chips).',
    mapJsonPath: 'assets/maps/level_09.json',
    requiredChips: 9,
    nextLevel: null,
    bgKey: 'bg_yellow',
    tintFar: 0x26210d,
    tintMid: 0x4d4319,
    parTimeGoldMs: 75000,
    parTimeSilverMs: 115000,
    unlocksUpgrade: 'wall_jump',
    baseUpgrades: ['dash', 'double_jump'],
  },
};

export const LEVEL_ORDER = [
  'level_01',
  'level_02',
  'level_03',
  'level_04',
  'level_05',
  'level_06',
  'level_07',
  'level_08',
  'level_09',
] as const;

export type RankGrade = 'S' | 'A' | 'B' | 'C';

export function calculateLevelRank(
  levelKey: string,
  timeMs: number,
  deaths: number
): RankGrade {
  const meta = LEVELS_CONFIG[levelKey] ?? LEVELS_CONFIG.level_01;
  if (deaths === 0 && timeMs <= meta.parTimeGoldMs) {
    return 'S';
  }
  if (deaths <= 1 && timeMs <= meta.parTimeSilverMs) {
    return 'A';
  }
  if (deaths <= 3) {
    return 'B';
  }
  return 'C';
}
