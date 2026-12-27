import type { L, Lang } from './types';

const SUPERSCRIPT: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const sup = (value: number | string) => String(value).split('').map((char) => SUPERSCRIPT[char] ?? char).join('');

/** Three significant figures; scientific notation outside 0.001–99999. */
export function fmt(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const magnitude = Math.abs(value);
  if (magnitude >= 1e5 || magnitude < 1e-3) {
    const [mantissa, exponent] = value.toExponential(2).split('e');
    return `${Number(mantissa)}×10${sup(Number(exponent))}`.replace('-', '−');
  }
  const rounded = Number.isInteger(value) ? value : Number(value.toPrecision(3));
  return String(rounded).replace('-', '−');
}

/** Unit names as written in Arabic-track and language-track Egyptian textbooks. */
export const UNITS: Record<string, L> = {
  '': { ar: '', en: '' },
  ohm: { ar: 'أوم', en: 'Ω' }, V: { ar: 'فولت', en: 'V' }, A: { ar: 'أمبير', en: 'A' }, mA: { ar: 'مللي أمبير', en: 'mA' },
  W: { ar: 'وات', en: 'W' }, T: { ar: 'تسلا', en: 'T' }, N: { ar: 'نيوتن', en: 'N' }, Wb: { ar: 'وبر', en: 'Wb' },
  eV: { ar: 'إلكترون فولت', en: 'eV' }, J: { ar: 'جول', en: 'J' }, uF: { ar: 'ميكروفاراد', en: 'μF' }, C: { ar: 'كولوم', en: 'C' },
  g: { ar: 'جم', en: 'g' }, L: { ar: 'لتر', en: 'L' }, mol: { ar: 'مول', en: 'mol' }, M: { ar: 'مول/لتر', en: 'mol/L' }, pct: { ar: '%', en: '%' },
  deg: { ar: 'درجة', en: '°' }, cm2s: { ar: 'سم²/ث', en: 'cm²/s' }, mps: { ar: 'م/ث', en: 'm/s' }, u: { ar: 'وحدة طول', en: 'units' }, u2: { ar: 'وحدة مساحة', en: 'square units' }, um: { ar: 'ميكرومتر', en: 'μm' }, nm: { ar: 'نانومتر', en: 'nm' }, cm: { ar: 'سم', en: 'cm' }, m: { ar: 'م', en: 'm' }, s: { ar: 'ث', en: 's' },
  ms2: { ar: 'م/ث²', en: 'm/s²' }, kmh: { ar: 'كم/س', en: 'km/h' }, Nm: { ar: 'نيوتن.متر', en: 'N·m' }, Ns: { ar: 'نيوتن.ثانية', en: 'N·s' }, pi: { ar: 'ط (π)', en: 'π' },
};

export function withUnit(value: number, unit: string): L {
  if (unit === 'deg') return { ar: `\`${fmt(value)}°\``, en: `\`${fmt(value)}°\`` };
  const number = `\`${fmt(value)}\``;
  const name = UNITS[unit] ?? { ar: unit, en: unit };
  return { ar: name.ar ? `${number} ${name.ar}` : number, en: name.en ? `${number} ${name.en}` : number };
}

export const marksLabel = (marks: number, lang: Lang) => (lang === 'ar' ? (marks === 1 ? 'درجة' : marks === 2 ? 'درجتان' : `${marks} درجات`) : `${marks} mark${marks === 1 ? '' : 's'}`);
