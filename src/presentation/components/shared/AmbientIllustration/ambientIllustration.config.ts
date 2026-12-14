/** Paleta das ilustrações (mesmos tons do design system). */
export const P = {
  ink: '#242421',
  paper: '#F6F4F0',
  white: '#FFFEFC',
  sage: '#427354',
  sageMid: '#7FA48B',
  sageLight: '#DCEEE1',
  terra: '#B4572B',
  terraLight: '#F3D3C0',
  amber: '#C08A1E',
  amberLight: '#FBE7B5',
  steel: '#365775',
  steelLight: '#DCE7F1',
  wood: '#C9A27A',
  woodDark: '#9C7650',
  stone: '#E7E2DA',
  shadow: '#24242114',
} as const;

export type SceneKey =
  | 'bathroom'
  | 'kitchen'
  | 'laundry'
  | 'living'
  | 'bedroom'
  | 'office'
  | 'tvPanel'
  | 'tiles'
  | 'general'
  | 'generic';

const EXACT: Record<string, SceneKey> = {
  banheiro: 'bathroom',
  cozinha: 'kitchen',
  lavanderia: 'laundry',
  sala: 'living',
  quarto: 'bedroom',
  'quarto 2': 'office',
  'sala / quarto': 'tvPanel',
  'cozinha / lavanderia': 'tiles',
  geral: 'general',
};

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

/** Escolhe a cena pelo nome do ambiente (exato e, se não houver, por palavra-chave). */
export function sceneFor(ambient: string): SceneKey {
  const n = normalize(ambient);
  if (EXACT[n]) return EXACT[n];
  if (n.includes('banh') || n.includes('lavabo')) return 'bathroom';
  if (n.includes('cozinha')) return 'kitchen';
  if (n.includes('lavand') || n.includes('area de servico')) return 'laundry';
  if (n.includes('escrit') || n.includes('home office')) return 'office';
  if (n.includes('quarto') || n.includes('suite')) return 'bedroom';
  if (n.includes('sala') || n.includes('estar')) return 'living';
  if (n.includes('geral') || n.includes('obra')) return 'general';
  return 'generic';
}

/** Cor de fundo do cartão por cena (para harmonizar a moldura com a ilustração). */
export const SCENE_TINT: Record<SceneKey, string> = {
  bathroom: P.steelLight,
  kitchen: P.amberLight,
  laundry: P.sageLight,
  living: P.terraLight,
  bedroom: P.stone,
  office: P.sageLight,
  tvPanel: P.amberLight,
  tiles: P.steelLight,
  general: P.stone,
  generic: P.stone,
};
