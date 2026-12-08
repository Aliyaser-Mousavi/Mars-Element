import { elementRepository } from './elementService';

export interface FormulaElementComponent {
  symbol: string;
  nameFa: string;
  count: number;
  atomicMass: number;
  totalMass: number;
  massPercentage: number;
}

export interface CalculationResult {
  formula: string;
  totalMolarMass: number;
  components: FormulaElementComponent[];
  error?: string;
}

const SUBSCRIPT_DIGIT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

function normalizeFormulaInput(rawFormula: string): string {
  return rawFormula
    .trim()
    .replace(/\s+/g, '')
    .replace(/[₀-₉]/g, (ch) => SUBSCRIPT_DIGIT_MAP[ch] ?? ch)
    .replace(/[·•⋅]/g, '.');
}

/**
 * Parses chemical formulas supporting symbols, positive integer subscripts,
 * nested parentheses/brackets, and hydrate segments (e.g. CuSO4.5H2O, K4[Fe(CN)6]).
 */
export function calculateMolarMass(rawFormula: string): CalculationResult {
  const formula = normalizeFormulaInput(rawFormula);
  if (!formula) {
    return {
      formula,
      totalMolarMass: 0,
      components: [],
      error: 'لطفاً یک فرمول شیمیایی وارد کنید.',
    };
  }

  try {
    const counts = parseFormulaCounts(formula);
    if (Object.keys(counts).length === 0) {
      return {
        formula,
        totalMolarMass: 0,
        components: [],
        error: 'فرمول شیمیایی معتبر نیست.',
      };
    }

    let totalMolarMass = 0;
    const components: FormulaElementComponent[] = [];

    for (const [symbol, count] of Object.entries(counts)) {
      const element = elementRepository.getBySymbol(symbol);
      if (!element) {
        return {
          formula,
          totalMolarMass: 0,
          components: [],
          error: `عنصر شیمیایی با نماد «${symbol}» در جدول تناوبی یافت نشد.`,
        };
      }

      const mass = element.physicalProperties.atomicMass.value ?? 0;
      const componentTotal = mass * count;
      totalMolarMass += componentTotal;

      components.push({
        symbol: element.identity.symbol,
        nameFa: element.identity.nameFa,
        count,
        atomicMass: mass,
        totalMass: componentTotal,
        massPercentage: 0,
      });
    }

    if (totalMolarMass > 0) {
      for (const comp of components) {
        comp.massPercentage = (comp.totalMass / totalMolarMass) * 100;
      }
    }

    components.sort((a, b) => b.totalMass - a.totalMass);

    return {
      formula,
      totalMolarMass,
      components,
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error
        ? err.message
        : 'خطا در تحلیل فرمول شیمیایی. پرانتزها و حروف بزرگ/کوچک را بررسی کنید.';
    return {
      formula,
      totalMolarMass: 0,
      components: [],
      error: message,
    };
  }
}

function splitTopLevelHydrates(formula: string): string[] {
  if (formula.startsWith('.') || formula.endsWith('.')) {
    throw new Error('نقطه هیدرات (.) نمی‌تواند در ابتدا یا انتهای فرمول قرار گیرد.');
  }

  const segments: string[] = [];
  const stack: string[] = [];
  let start = 0;

  for (let i = 0; i < formula.length; i++) {
    const ch = formula[i];
    if (ch === '(' || ch === '[') {
      stack.push(ch);
    } else if (ch === ')' || ch === ']') {
      const open = stack.pop();
      if (!open) {
        throw new Error('پرانتز یا کروشه باز متناظر در فرمول یافت نشد.');
      }
      if ((open === '(' && ch !== ')') || (open === '[' && ch !== ']')) {
        throw new Error('عدم تطابق پرانتز و کروشه در فرمول شیمیایی.');
      }
    } else if (ch === '.') {
      if (stack.length > 0) {
        throw new Error('نقطه هیدرات (.) نمی‌تواند داخل پرانتز یا کروشه قرار گیرد.');
      }
      const seg = formula.slice(start, i);
      if (!seg) {
        throw new Error('تکرار نقطه هیدرات (..) در فرمول مجاز نیست.');
      }
      segments.push(seg);
      start = i + 1;
    }
  }

  if (stack.length > 0) {
    throw new Error('پرانتز یا کروشه در فرمول بسته نشده است.');
  }

  const lastSeg = formula.slice(start);
  if (!lastSeg) {
    throw new Error('بخش پس از نقطه هیدرات (.) نمی‌تواند خالی باشد.');
  }
  segments.push(lastSeg);

  return segments;
}

function parseFormulaCounts(formula: string): Record<string, number> {
  const segments = splitTopLevelHydrates(formula);
  const totalCounts: Record<string, number> = {};

  segments.forEach((segment, segmentIdx) => {
    let cursor = 0;
    let segmentMultiplier = 1;

    // Leading stoichiometric multiplier is supported for hydrate segments (e.g. .5H2O)
    if (segmentIdx > 0 && /[0-9]/.test(segment[0])) {
      let numStr = '';
      while (cursor < segment.length && /[0-9]/.test(segment[cursor])) {
        numStr += segment[cursor];
        cursor++;
      }
      const parsed = parseInt(numStr, 10);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error('ضریب هیدرات باید یک عدد صحیح بزرگ‌تر از صفر باشد.');
      }
      segmentMultiplier = parsed;
      if (cursor >= segment.length) {
        throw new Error('پس از ضریب هیدرات باید یک فرمول شیمیایی معتبر وارد شود.');
      }
    }

    function readSubscript(): number {
      let numStr = '';
      while (cursor < segment.length && /[0-9]/.test(segment[cursor])) {
        numStr += segment[cursor];
        cursor++;
      }
      if (!numStr) return 1;
      const parsed = parseInt(numStr, 10);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error('زیروند عددی در فرمول شیمیایی باید بزرگ‌تر از صفر باشد.');
      }
      return parsed;
    }

    function parseGroup(expectedCloser: ')' | ']' | null): Record<string, number> {
      const groupCounts: Record<string, number> = {};
      let hasToken = false;

      while (cursor < segment.length) {
        const char = segment[cursor];

        if (char === '(' || char === '[') {
          cursor++;
          const innerCloser = char === '(' ? ')' : ']';
          const innerCounts = parseGroup(innerCloser);
          const multiplier = readSubscript();
          for (const [sym, count] of Object.entries(innerCounts)) {
            groupCounts[sym] = (groupCounts[sym] || 0) + count * multiplier;
          }
          hasToken = true;
        } else if (char === ')' || char === ']') {
          if (expectedCloser === null) {
            throw new Error(`پرانتز یا کروشه باز متناظر برای «${char}» وجود ندارد.`);
          }
          if (char !== expectedCloser) {
            throw new Error('نوع پرانتز یا کروشه باز و بسته با یکدیگر همخوانی ندارد.');
          }
          if (!hasToken) {
            throw new Error('پرانتز یا کروشه خالی در فرمول مجاز نیست.');
          }
          cursor++;
          return groupCounts;
        } else if (/[A-Z]/.test(char)) {
          let sym = char;
          cursor++;
          if (cursor < segment.length && /[a-z]/.test(segment[cursor])) {
            sym += segment[cursor];
            cursor++;
          }
          const count = readSubscript();
          groupCounts[sym] = (groupCounts[sym] || 0) + count;
          hasToken = true;
        } else if (/[a-z]/.test(char)) {
          throw new Error(
            `نویسه «${char}» نامعتبر است؛ نماد هر عنصر با حرف بزرگ آغاز می‌شود (مثال: H2O).`
          );
        } else if (/[0-9]/.test(char)) {
          throw new Error(
            'عدد باید بلافاصله پس از نماد عنصر یا پرانتز بسته قرار گیرد.'
          );
        } else {
          throw new Error(`نویسه نامعتبر «${char}» در فرمول یافت شد.`);
        }
      }

      if (expectedCloser !== null) {
        throw new Error('پرانتز یا کروشه در فرمول بسته نشده است.');
      }
      if (!hasToken) {
        throw new Error('فرمول شیمیایی معتبر نیست.');
      }

      return groupCounts;
    }

    const segmentCounts = parseGroup(null);
    if (cursor !== segment.length) {
      throw new Error('ساختار فرمول شیمیایی معتبر نیست.');
    }

    for (const [sym, count] of Object.entries(segmentCounts)) {
      totalCounts[sym] = (totalCounts[sym] || 0) + count * segmentMultiplier;
    }
  });

  return totalCounts;
}
