import { Formula1Results, Formula2Results, CalculationResults } from './types';

export function calculateFormulas(high: number, low: number): CalculationResults {
  const P = high - low;
  const A = P / 3.73;
  
  // Formula 1
  const B = A + high;
  const C = P / 18;
  const D = B - C;

  // Formula 2
  const twoB = A * 4.73;
  const twoD = twoB - C;

  return {
    high,
    low,
    formula1: { P, A, B, C, D },
    formula2: { P, A, twoB, C, twoD }
  };
}

export function generateTelegramText(
  label: string,
  high: number,
  low: number,
  f1: Formula1Results,
  f2: Formula2Results,
  precision: number,
  lang: 'uz' | 'en'
): string {
  const labelText = label ? `🏷️ *${label}*\n` : '📊 *Formula Kalkulyatori Natijalari*\n';
  const formatNum = (num: number) => num.toFixed(precision);

  if (lang === 'uz') {
    return `${labelText}
📈 *Kiritilgan narxlar:*
• High: ${formatNum(high)}
• Low: ${formatNum(low)}
• Diapazon (P): ${formatNum(high - low)}

🔷 *1-Formula (Standart):*
• P: ${formatNum(f1.P)}
• A (P / 3.73): ${formatNum(f1.A)}
• B (A + High): ${formatNum(f1.B)}
• C (P / 18): ${formatNum(f1.C)}
• *🎯 Target D (B - C): ${formatNum(f1.D)}*

🔶 *2-Formula (Kengaytirilgan):*
• P: ${formatNum(f2.P)}
• A: ${formatNum(f2.A)}
• 2B (A × 4.73): ${formatNum(f2.twoB)}
• C: ${formatNum(f2.C)}
• *🎯 Target 2D (2B - C): ${formatNum(f2.twoD)}*

🔄 @FormulaKalkulyatorBot orqali hisoblandi.
`;
  } else {
    return `${labelText}
📈 *Input Prices:*
• High: ${formatNum(high)}
• Low: ${formatNum(low)}
• Range (P): ${formatNum(high - low)}

🔷 *Formula 1 (Standard):*
• P: ${formatNum(f1.P)}
• A (P / 3.73): ${formatNum(f1.A)}
• B (A + High): ${formatNum(f1.B)}
• C (P / 18): ${formatNum(f1.C)}
• *🎯 Target D (B - C): ${formatNum(f1.D)}*

🔶 *Formula 2 (Extended):*
• P: ${formatNum(f2.P)}
• A: ${formatNum(f2.A)}
• 2B (A × 4.73): ${formatNum(f2.twoB)}
• C: ${formatNum(f2.C)}
• *🎯 Target 2D (2B - C): ${formatNum(f2.twoD)}*

🔄 Calculated via Trading Formula Calculator.
`;
  }
}
