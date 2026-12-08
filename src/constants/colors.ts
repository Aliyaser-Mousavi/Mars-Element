import { ElementCategory, ElementFamilyColors, ThemeColors } from '@/types';

/**
 * Mars Element - Futuristic Dark-Only Scientific Palette
 * Deep graphite / midnight layered surfaces with controlled emerald-turquoise accents.
 */

export const DARK_PALETTE = {
  background: '#080C12',
  surface: '#111A26',
  surfaceElevated: '#172536',
  surfaceSubtle: '#0C131C',
  surfaceMuted: '#152130',
  surfaceOverlay: 'rgba(6, 10, 16, 0.88)',
  accent: '#35D6B0',
  accentStrong: '#25B896',
  accentSoft: 'rgba(53, 214, 176, 0.14)',
  accentBorder: 'rgba(53, 214, 176, 0.36)',
  accentGlow: 'rgba(53, 214, 176, 0.22)',
  primaryText: '#F4F7FC',
  secondaryText: '#9AA8B8',
  mutedText: '#657487',
  inverseText: '#080C12',
  border: '#263447',
  borderSubtle: '#1A2636',
  borderStrong: '#344760',
  goldenAccent: '#EAB354',
  oceanBlue: '#5AA9E6',
  purple: '#A48CE2',
  coral: '#F07178',
} as const;

export const ELEMENT_FAMILY_COLORS: ElementFamilyColors = {
  alkaliMetals: '#E8A348',
  alkalineEarthMetals: '#E2726E',
  transitionMetals: '#569CD6',
  postTransitionMetals: '#73A1B2',
  metalloids: '#9E86D8',
  nonmetals: '#35D6B0',
  halogens: '#48C2C5',
  nobleGases: '#6B93E0',
  lanthanides: '#C982AC',
  actinides: '#A67BC4',
  unknown: '#7C8B9E',
} as const;

export const CATEGORY_COLOR_MAP: Record<ElementCategory, string> = {
  'alkali-metal': ELEMENT_FAMILY_COLORS.alkaliMetals,
  'alkaline-earth-metal': ELEMENT_FAMILY_COLORS.alkalineEarthMetals,
  'transition-metal': ELEMENT_FAMILY_COLORS.transitionMetals,
  'post-transition-metal': ELEMENT_FAMILY_COLORS.postTransitionMetals,
  metalloid: ELEMENT_FAMILY_COLORS.metalloids,
  nonmetal: ELEMENT_FAMILY_COLORS.nonmetals,
  halogen: ELEMENT_FAMILY_COLORS.halogens,
  'noble-gas': ELEMENT_FAMILY_COLORS.nobleGases,
  lanthanide: ELEMENT_FAMILY_COLORS.lanthanides,
  actinide: ELEMENT_FAMILY_COLORS.actinides,
  unknown: ELEMENT_FAMILY_COLORS.unknown,
};

export const DARK_THEME: ThemeColors = {
  // Legacy keys mapped to readable dark-only equivalents
  forestGreen: '#55E0BF',
  scientificGreen: DARK_PALETTE.accent,
  lightGreen: DARK_PALETTE.accentSoft,

  // Backgrounds & layered surfaces
  background: DARK_PALETTE.background,
  surface: DARK_PALETTE.surface,
  surfaceElevated: DARK_PALETTE.surfaceElevated,
  surfaceSubtle: DARK_PALETTE.surfaceSubtle,
  surfaceMuted: DARK_PALETTE.surfaceMuted,
  surfaceOverlay: DARK_PALETTE.surfaceOverlay,

  // Accents
  accent: DARK_PALETTE.accent,
  accentStrong: DARK_PALETTE.accentStrong,
  accentSoft: DARK_PALETTE.accentSoft,
  accentBorder: DARK_PALETTE.accentBorder,
  accentGlow: DARK_PALETTE.accentGlow,
  goldenAccent: DARK_PALETTE.goldenAccent,
  oceanBlue: DARK_PALETTE.oceanBlue,
  purple: DARK_PALETTE.purple,
  coral: DARK_PALETTE.coral,

  // Typography hierarchy
  primaryText: DARK_PALETTE.primaryText,
  secondaryText: DARK_PALETTE.secondaryText,
  mutedText: DARK_PALETTE.mutedText,
  inverseText: DARK_PALETTE.inverseText,

  // Borders & controls
  border: DARK_PALETTE.border,
  borderSubtle: DARK_PALETTE.borderSubtle,
  borderStrong: DARK_PALETTE.borderStrong,
  card: DARK_PALETTE.surface,
  cardBorder: DARK_PALETTE.border,
  separator: DARK_PALETTE.borderSubtle,
  inputBackground: DARK_PALETTE.surfaceSubtle,
  inputBorder: DARK_PALETTE.border,
  focusBorder: DARK_PALETTE.accent,
  chipBackground: DARK_PALETTE.surfaceMuted,
  chipBorder: DARK_PALETTE.border,
  shadow: 'rgba(0, 0, 0, 0.55)',

  elementFamilies: ELEMENT_FAMILY_COLORS,
  semantic: {
    success: '#35D6B0',
    successSoft: 'rgba(53, 214, 176, 0.14)',
    warning: '#EAB354',
    warningSoft: 'rgba(234, 179, 84, 0.14)',
    error: '#F07178',
    errorSoft: 'rgba(240, 113, 120, 0.14)',
    info: '#5AA9E6',
    infoSoft: 'rgba(90, 169, 230, 0.14)',
  },
};
