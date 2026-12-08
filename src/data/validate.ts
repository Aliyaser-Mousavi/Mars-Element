import { ALL_ELEMENTS } from './elements';
import {
  ChemicalElement,
  ElementBlock,
  ElementCategory,
  StandardState,
} from '@/types/element';

export interface ValidationReport {
  isValid: boolean;
  totalCount: number;
  uniqueNumbersCount: number;
  uniqueSymbolsCount: number;
  shellSumErrors: Array<{ atomicNumber: number; symbol: string; sum: number }>;
  missingPersianName: Array<{ atomicNumber: number; symbol: string }>;
  invalidPeriods: Array<{ atomicNumber: number; period: number }>;
  invalidGroups: Array<{ atomicNumber: number; group: number | null }>;
  missingRequiredFields: Array<{ atomicNumber: number; field: string }>;
  stats: {
    totalElements: number;
    superheavyPredictedCount: number;
    radioactiveCount: number;
    syntheticCount: number;
    solidCount: number;
    liquidCount: number;
    gasCount: number;
  };
}

const VALID_BLOCKS = new Set<ElementBlock>(['s', 'p', 'd', 'f']);
const VALID_STATES = new Set<StandardState>(['solid', 'liquid', 'gas', 'unknown']);
const VALID_CATEGORIES = new Set<ElementCategory>([
  'alkali-metal',
  'alkaline-earth-metal',
  'transition-metal',
  'post-transition-metal',
  'metalloid',
  'nonmetal',
  'halogen',
  'noble-gas',
  'lanthanide',
  'actinide',
  'unknown',
]);

function isNonEmptyString(val: unknown): boolean {
  return typeof val === 'string' && val.trim().length > 0;
}

function validateRequiredFields(
  el: ChemicalElement,
  report: ValidationReport
): void {
  const z = el.identity.atomicNumber;
  const markMissing = (field: string) => {
    report.missingRequiredFields.push({ atomicNumber: z, field });
    report.isValid = false;
  };

  if (typeof z !== 'number' || !Number.isInteger(z) || z < 1 || z > 118) {
    markMissing('identity.atomicNumber');
  }
  if (!isNonEmptyString(el.identity.symbol)) markMissing('identity.symbol');
  if (!isNonEmptyString(el.identity.nameEn)) markMissing('identity.nameEn');
  if (!isNonEmptyString(el.identity.pronunciationFa)) {
    markMissing('identity.pronunciationFa');
  }
  if (!isNonEmptyString(el.identity.descriptionFa)) {
    markMissing('identity.descriptionFa');
  }

  if (!VALID_BLOCKS.has(el.classification.block)) {
    markMissing('classification.block');
  }
  if (!VALID_CATEGORIES.has(el.classification.category)) {
    markMissing('classification.category');
  }
  if (!VALID_STATES.has(el.classification.standardState)) {
    markMissing('classification.standardState');
  }

  if (el.atomicStructure.protons !== z) {
    markMissing('atomicStructure.protons');
  }
  if (el.atomicStructure.electrons !== z) {
    markMissing('atomicStructure.electrons');
  }
  if (
    typeof el.atomicStructure.neutrons !== 'number' ||
    el.atomicStructure.neutrons < 0
  ) {
    markMissing('atomicStructure.neutrons');
  }
  if (!isNonEmptyString(el.atomicStructure.electronConfiguration)) {
    markMissing('atomicStructure.electronConfiguration');
  }
  if (!isNonEmptyString(el.atomicStructure.abbreviatedConfiguration)) {
    markMissing('atomicStructure.abbreviatedConfiguration');
  }
  if (
    !Array.isArray(el.atomicStructure.electronShells) ||
    el.atomicStructure.electronShells.length === 0 ||
    el.atomicStructure.electronShells.some((count) => count <= 0)
  ) {
    markMissing('atomicStructure.electronShells');
  }

  const mass = el.physicalProperties.atomicMass?.value;
  if (typeof mass !== 'number' || !Number.isFinite(mass) || mass <= 0) {
    markMissing('physicalProperties.atomicMass.value');
  }
  if (!isNonEmptyString(el.physicalProperties.appearanceFa)) {
    markMissing('physicalProperties.appearanceFa');
  }
  if (!isNonEmptyString(el.physicalProperties.colorFa)) {
    markMissing('physicalProperties.colorFa');
  }

  if (!isNonEmptyString(el.chemicalProperties.reactivityFa)) {
    markMissing('chemicalProperties.reactivityFa');
  }
  if (!isNonEmptyString(el.chemicalProperties.chemicalBehaviorFa)) {
    markMissing('chemicalProperties.chemicalBehaviorFa');
  }

  if (!isNonEmptyString(el.history.discovererFa)) {
    markMissing('history.discovererFa');
  }
  const dy = el.history.discoveryYear;
  if (
    dy === null ||
    dy === undefined ||
    (typeof dy === 'string' && dy.trim().length === 0) ||
    (typeof dy === 'number' && !Number.isFinite(dy))
  ) {
    markMissing('history.discoveryYear');
  }
  if (!isNonEmptyString(el.history.nameOriginFa)) {
    markMissing('history.nameOriginFa');
  }
  if (!isNonEmptyString(el.history.namingExplanationFa)) {
    markMissing('history.namingExplanationFa');
  }

  if (!Array.isArray(el.applications.industrial)) {
    markMissing('applications.industrial');
  }
  if (!Array.isArray(el.applications.scientific)) {
    markMissing('applications.scientific');
  }
  if (!Array.isArray(el.applications.everyday)) {
    markMissing('applications.everyday');
  }

  if (!isNonEmptyString(el.safety.toxicityFa)) {
    markMissing('safety.toxicityFa');
  }
  if (typeof el.safety.radioactivity !== 'boolean') {
    markMissing('safety.radioactivity');
  }
  if (!isNonEmptyString(el.safety.precautionsFa)) {
    markMissing('safety.precautionsFa');
  }
  if (!isNonEmptyString(el.safety.hazardsFa)) {
    markMissing('safety.hazardsFa');
  }

  if (
    typeof el.isotopes.stableCount !== 'number' ||
    el.isotopes.stableCount < 0
  ) {
    markMissing('isotopes.stableCount');
  }
  if (
    !Array.isArray(el.isotopes.commonIsotopes) ||
    el.isotopes.commonIsotopes.length === 0
  ) {
    markMissing('isotopes.commonIsotopes');
  }

  if (!isNonEmptyString(el.additionalContent.summaryFa)) {
    markMissing('additionalContent.summaryFa');
  }
  if (!Array.isArray(el.additionalContent.funFactsFa)) {
    markMissing('additionalContent.funFactsFa');
  }
  if (!isNonEmptyString(el.additionalContent.naturalOccurrenceFa)) {
    markMissing('additionalContent.naturalOccurrenceFa');
  }
  if (!Array.isArray(el.additionalContent.keyCompoundsFa)) {
    markMissing('additionalContent.keyCompoundsFa');
  }
  if (!isNonEmptyString(el.additionalContent.educationalNotesFa)) {
    markMissing('additionalContent.educationalNotesFa');
  }
}

/**
 * Validates the complete chemistry dataset against scientific invariants
 */
export function validateChemistryDatabase(): ValidationReport {
  const report: ValidationReport = {
    isValid: true,
    totalCount: ALL_ELEMENTS.length,
    uniqueNumbersCount: 0,
    uniqueSymbolsCount: 0,
    shellSumErrors: [],
    missingPersianName: [],
    invalidPeriods: [],
    invalidGroups: [],
    missingRequiredFields: [],
    stats: {
      totalElements: ALL_ELEMENTS.length,
      superheavyPredictedCount: 0,
      radioactiveCount: 0,
      syntheticCount: 0,
      solidCount: 0,
      liquidCount: 0,
      gasCount: 0,
    },
  };

  const atomicNumbers = new Set<number>();
  const symbols = new Set<string>();

  for (const el of ALL_ELEMENTS) {
    const z = el.identity.atomicNumber;
    const sym = el.identity.symbol;

    atomicNumbers.add(z);
    symbols.add(sym.toLowerCase());

    // 1. Electron shell sum validation
    const shellSum = el.atomicStructure.electronShells.reduce(
      (a, b) => a + b,
      0
    );
    if (shellSum !== z) {
      report.shellSumErrors.push({ atomicNumber: z, symbol: sym, sum: shellSum });
      report.isValid = false;
    }

    // 2. Persian name presence
    if (!el.identity.nameFa || el.identity.nameFa.trim().length === 0) {
      report.missingPersianName.push({ atomicNumber: z, symbol: sym });
      report.isValid = false;
    }

    // 3. Period validation (1 to 7)
    if (el.classification.period < 1 || el.classification.period > 7) {
      report.invalidPeriods.push({
        atomicNumber: z,
        period: el.classification.period,
      });
      report.isValid = false;
    }

    // 4. Group validation (1..18, or null specifically for lanthanide/actinide)
    const grp = el.classification.group;
    const isFSeries =
      el.classification.category === 'lanthanide' ||
      el.classification.category === 'actinide';
    const isValidGroup =
      grp === null ? isFSeries : grp >= 1 && grp <= 18;
    if (!isValidGroup) {
      report.invalidGroups.push({ atomicNumber: z, group: grp });
      report.isValid = false;
    }

    // 5. Required fields and scientific integrity validation
    validateRequiredFields(el, report);

    // 6. Stats computation
    if (z >= 104) {
      report.stats.superheavyPredictedCount++;
    }
    if (el.safety.radioactivity) {
      report.stats.radioactiveCount++;
    }
    if (z === 43 || z === 61 || z >= 93) {
      report.stats.syntheticCount++;
    }

    if (el.classification.standardState === 'solid') report.stats.solidCount++;
    else if (el.classification.standardState === 'liquid')
      report.stats.liquidCount++;
    else if (el.classification.standardState === 'gas') report.stats.gasCount++;
  }

  report.uniqueNumbersCount = atomicNumbers.size;
  report.uniqueSymbolsCount = symbols.size;

  if (
    report.totalCount !== 118 ||
    report.uniqueNumbersCount !== 118 ||
    report.uniqueSymbolsCount !== 118
  ) {
    report.isValid = false;
  }

  return report;
}
