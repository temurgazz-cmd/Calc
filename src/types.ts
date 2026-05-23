export type Language = 'uz' | 'en';

export type Theme = 'dark' | 'light';

export interface Formula1Results {
  P: number;
  A: number;
  B: number;
  C: number;
  D: number;
}

export interface Formula2Results {
  P: number;
  A: number;
  twoB: number;
  C: number;
  twoD: number;
}

export interface CalculationResults {
  high: number;
  low: number;
  formula1: Formula1Results;
  formula2: Formula2Results;
}

export interface HistoryItem {
  id: string;
  timestamp: string;
  label: string;
  high: number;
  low: number;
  formula1: Formula1Results;
  formula2: Formula2Results;
}

export interface Translations {
  title: string;
  subtitle: string;
  highInput: string;
  lowInput: string;
  highPlaceholder: string;
  lowPlaceholder: string;
  calculate: string;
  clear: string;
  historyTitle: string;
  noHistory: string;
  labelPlaceholder: string;
  saveToHistory: string;
  copyTelegram: string;
  copied: string;
  formula1Title: string;
  formula2Title: string;
  resultsTab: string;
  chartTab: string;
  formulaTab: string;
  historyTab: string;
  inputHeader: string;
  settings: string;
  language: string;
  darkTheme: string;
  lightTheme: string;
  stepsExplanation: string;
  rangeVal: string;
  targetVal: string;
  descriptionVal: string;
  activeTarget: string;
  lowPrice: string;
  highPrice: string;
  unlockedLevels: string;
  deleteLabel: string;
  exportImport: string;
  exportBtn: string;
  importBtn: string;
}
