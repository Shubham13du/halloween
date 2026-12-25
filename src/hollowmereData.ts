export const ASSETS = {
  scene1:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_023809_d6836117-c958-4680-aa43-1e1973fbc17c.png&w=2400&q=85',
  scene2:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_023812_40e3f5f5-a613-4a33-9c78-4cab8b04a992.png&w=2400&q=85',
  scene3:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_023814_b2c8f33a-3c90-4aa1-bb91-cce7f0deb878.png&w=2400&q=85',
  scene4:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_023817_3e21faea-ad1c-4723-be92-9b22692094e1.png&w=2400&q=85',
  scene5:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_023819_5b21be3d-159e-4d1d-a3b3-80339bc5d5f1.png&w=2400&q=85',
  seam1:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_025938_e54c50c3-9748-4d00-af68-886bef6e65e7.png&w=2400&q=85',
  seam2:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_030022_7a86d576-94d5-4069-b515-62547af3b50c.png&w=2400&q=85',
  seam3:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_025940_a85237c9-d7e3-4c28-b1d9-71ad7d8cbca4.png&w=2400&q=85',
  seam4:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_025942_debc2172-5187-4ad4-af0d-307c5e0277b5.png&w=2400&q=85',
  sprites:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261029_023917_156ac3d3-e103-4a95-947d-07554914ab0b.png&w=1024&q=85',
} as const;

const SHEET_W = 1024;
const SHEET_H = 688;

export type GhostKind = 'ghost1' | 'ghost2' | 'ghost3' | 'ghost4';

export const GHOST_CROPS: Record<GhostKind, [number, number, number, number]> = {
  ghost1: [39, 103, 204, 221],
  ghost2: [303, 122, 152, 212],
  ghost3: [538, 125, 208, 201],
  ghost4: [833, 70, 131, 280],
};

export function spriteCropStyle(kind: GhostKind, widthPct: number) {
  const [x, y, w, h] = GHOST_CROPS[kind];
  return {
    width: `${widthPct}%`,
    aspectRatio: `${w} / ${h}`,
    backgroundImage: `url('${ASSETS.sprites}')`,
    backgroundSize: `${(SHEET_W / w) * 100}% ${(SHEET_H / h) * 100}%`,
    backgroundPosition: `${(x / (SHEET_W - w)) * 100}% ${(y / (SHEET_H - h)) * 100}%`,
  };
}

export interface GlowSpec {
  left: number;
  top: number;
  width: number;
  cold?: boolean;
  delay?: number;
}

export interface FallSpec {
  left: number;
  top: number;
  width: number;
  height: number;
  kind: 'ghost' | 'lava';
  speed: number;
  body?: boolean;
}

export interface GhostSpec {
  kind: GhostKind;
  x: number;
  y: number;
  width: number;
  phase: number;
}

// Scene 1: Hero
export const HERO_FALLS: FallSpec[] = [
  { left: 47.4, top: 51, width: 5.6, height: 22, kind: 'ghost', speed: 1 },
  { left: 44, top: 80, width: 12.4, height: 34, kind: 'ghost', speed: 1.15 },
];

export const HERO_GLOWS: GlowSpec[] = [
  { left: 4.8, top: 54.4, width: 4.6, delay: 0.0 },
  { left: 18.5, top: 50.6, width: 3.6, delay: 0.4 },
  { left: 17.5, top: 69.4, width: 3.8, delay: 0.9 },
  { left: 25.9, top: 38.3, width: 2.6, delay: 1.3 },
  { left: 31.6, top: 42, width: 2.4, delay: 1.8 },
  { left: 30.4, top: 63, width: 2.4, delay: 2.2 },
  { left: 80, top: 36.7, width: 3, delay: 0.6 },
  { left: 85, top: 45.3, width: 3, delay: 1.1 },
  { left: 93.8, top: 53, width: 4.6, delay: 1.6 },
  { left: 87.8, top: 73, width: 3.8, delay: 2.1 },
  { left: 74.5, top: 61, width: 2.6, delay: 0.3 },
  { left: 67.2, top: 64.8, width: 2.6, delay: 2.5 },
];

export const HERO_GHOSTS: GhostSpec[] = [
  { kind: 'ghost1', x: 21, y: 30, width: 4.2, phase: 0.4 },
  { kind: 'ghost2', x: 78, y: 21, width: 3.4, phase: 1.9 },
  { kind: 'ghost4', x: 64, y: 44, width: 2.8, phase: 3.4 },
  { kind: 'ghost3', x: 36, y: 46, width: 2.4, phase: 5.0 },
];

// Scene 2: Our Story (Crypt Laboratory)
export const STORY_FALLS: FallSpec[] = [
  { left: 40.6, top: 0, width: 17.2, height: 90, kind: 'ghost', speed: 0.9 },
];

export const STORY_GLOWS: GlowSpec[] = [
  // Crystal ball
  { left: 20.3, top: 69.8, width: 7, cold: true, delay: 0.2 },
  // Ghost jars in tower
  { left: 72.5, top: 19, width: 5, cold: true, delay: 0.7 },
  { left: 80.4, top: 18.1, width: 4.4, cold: true, delay: 1.4 },
  { left: 76, top: 41.6, width: 5.6, cold: true, delay: 2.1 },
  { left: 85, top: 43.3, width: 4, cold: true, delay: 2.8 },
  { left: 70.5, top: 68.5, width: 4.4, cold: true, delay: 0.9 },
  { left: 77.3, top: 63.7, width: 4.4, cold: true, delay: 1.7 },
  { left: 85.3, top: 66.3, width: 4, cold: true, delay: 2.4 },
  // Warm
  { left: 7.6, top: 85, width: 4.4, delay: 0.5 },
  { left: 13.2, top: 87, width: 3.2, delay: 1.5 },
  { left: 92.2, top: 84, width: 3.6, delay: 2.3 },
];

export const STORY_GHOSTS: GhostSpec[] = [
  { kind: 'ghost4', x: 30, y: 22, width: 2.6, phase: 2.2 },
];

// Scene 3: The Rites (Mill Wheel Chamber)
export const RITES_FALLS: FallSpec[] = [
  { left: 19.5, top: 0, width: 18, height: 38, kind: 'ghost', speed: 1.05 },
];

export const RITES_GLOWS: GlowSpec[] = [
  // Wheel pumpkins
  { left: 12, top: 34, width: 4.2, delay: 0.1 },
  { left: 37.5, top: 47.7, width: 4.2, delay: 0.8 },
  { left: 32.3, top: 52.6, width: 4.2, delay: 1.5 },
  { left: 11.7, top: 62.3, width: 4.2, delay: 2.1 },
  { left: 39, top: 78.2, width: 4.2, delay: 2.6 },
  // Cold spellbooks
  { left: 64.5, top: 70.3, width: 9, cold: true, delay: 0.4 },
  { left: 88.5, top: 70.7, width: 9, cold: true, delay: 1.9 },
  // Candles
  { left: 61.4, top: 75, width: 2.4, delay: 0.3 },
  { left: 72.6, top: 75.4, width: 2.4, delay: 1.2 },
  { left: 91.5, top: 75.4, width: 2.4, delay: 2.0 },
];

// Scene 4: Plan Your Night (Cauldron Foundry)
export const NIGHT_FALLS: FallSpec[] = [
  { left: 67.4, top: 0, width: 11.8, height: 37, kind: 'ghost', speed: 1 },
  { left: 62.3, top: 66.5, width: 1.8, height: 25, kind: 'lava', speed: 0.55 },
  { left: 69.4, top: 66.5, width: 1.8, height: 25, kind: 'lava', speed: 0.6 },
  { left: 76.5, top: 66.5, width: 1.8, height: 25, kind: 'lava', speed: 0.5 },
];

export const NIGHT_GLOWS: GlowSpec[] = [
  { left: 70, top: 93, width: 26, delay: 0.0 },
  { left: 16.8, top: 78.2, width: 6, delay: 0.7 },
  { left: 27.8, top: 85.3, width: 4, delay: 1.4 },
  { left: 18, top: 66.3, width: 8, delay: 2.0 },
  { left: 73, top: 33, width: 14, cold: true, delay: 0.5 },
];

// Scene 5: Finale (Lantern Lake)
export const FINALE_GLOWS: GlowSpec[] = [
  { left: 29.9, top: 76.7, width: 3.4, delay: 0.2 },
  { left: 32.9, top: 72.7, width: 2.4, delay: 0.9 },
  { left: 45.9, top: 72.7, width: 2.4, delay: 1.5 },
  { left: 48.3, top: 77.4, width: 3.6, delay: 2.1 },
  { left: 55.4, top: 81.8, width: 4, delay: 0.4 },
  { left: 58.1, top: 75.6, width: 3.2, delay: 1.1 },
  { left: 53.9, top: 72.2, width: 2.2, delay: 1.8 },
  { left: 62.5, top: 72.5, width: 2.2, delay: 2.5 },
  { left: 69.9, top: 80.9, width: 4, delay: 0.6 },
  { left: 74.9, top: 75.9, width: 3.2, delay: 1.3 },
  { left: 73, top: 72.3, width: 2.2, delay: 2.0 },
  { left: 79.1, top: 72.5, width: 2.2, delay: 2.7 },
  { left: 24.8, top: 72.1, width: 2.2, delay: 0.8 },
  { left: 7.8, top: 65.4, width: 5, delay: 1.6 },
  { left: 89.8, top: 76.9, width: 5, delay: 2.3 },
];

export const FINALE_GHOSTS: GhostSpec[] = [
  { kind: 'ghost2', x: 66, y: 26, width: 3, phase: 1.1 },
  { kind: 'ghost1', x: 27, y: 38, width: 2.6, phase: 3.9 },
];

// Seam configurations
export interface SeamSpec {
  id: string;
  image: string;
  alt: string;
  focus: number;
  fall?: FallSpec;
}

export const SEAMS: SeamSpec[] = [
  {
    id: 'seam-1',
    image: ASSETS.seam1,
    alt: 'Canyon rock floor with jack-o-lanterns over the crypt cave ceiling',
    focus: 48,
    fall: {
      left: 44.8,
      top: 2,
      width: 10.4,
      height: 90,
      kind: 'ghost',
      speed: 1,
      body: true,
    },
  },
  {
    id: 'seam-2',
    image: ASSETS.seam2,
    alt: 'Crypt flagstones with skulls and candles over the mill timber ceiling',
    focus: 40,
    fall: {
      left: 21.4,
      top: 22,
      width: 10.6,
      height: 74,
      kind: 'ghost',
      speed: 1,
      body: true,
    },
  },
  {
    id: 'seam-3',
    image: ASSETS.seam3,
    alt: 'Mill iron grate floor over the cauldron foundry pipes and ceiling',
    focus: 66,
    fall: {
      left: 60.8,
      top: 46,
      width: 13.6,
      height: 50,
      kind: 'ghost',
      speed: 1,
      body: true,
    },
  },
  {
    id: 'seam-4',
    image: ASSETS.seam4,
    alt: 'Foundry floor with potion puddles over the jagged sea-cave ceiling',
    focus: 45,
  },
];
