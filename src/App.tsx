/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ChangeEvent } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  Copy, 
  Plus, 
  RotateCcw, 
  HelpCircle, 
  History, 
  Settings, 
  Share2, 
  DollarSign, 
  LineChart, 
  Download, 
  Upload, 
  Languages, 
  Percent, 
  ChevronRight, 
  Info, 
  Layers, 
  Smartphone,
  Sparkles,
  Check,
  Calendar,
  Layers3
} from 'lucide-react';
import { translations } from './translations';
import { calculateFormulas, generateTelegramText } from './utils';
import { CalculationResults, HistoryItem, Theme } from './types';

// Trading asset presets with default settings and XAUUSD included
const ASSET_PRESETS = [
  { symbol: 'XAU/USD (Gold)', high: 2422.50, low: 2392.20, precision: 2, icon: '🔥' },
  { symbol: 'BTC/USDT', high: 68650.0, low: 67200.0, precision: 1, icon: '🪙' },
  { symbol: 'EUR/USD', high: 1.08950, low: 1.08120, precision: 5, icon: '🇪🇺' },
  { symbol: 'GBP/USD', high: 1.27800, low: 1.26920, precision: 5, icon: '🇬🇧' },
  { symbol: 'ETH/USDT', high: 3540.25, low: 3415.80, precision: 2, icon: '💎' },
];

export default function App() {
  const [lang, setLang] = useState<'uz' | 'en'>('uz');
  const [theme, setTheme] = useState<Theme>('dark');
  const [highInput, setHighInput] = useState<string>('2422.50');
  const [lowInput, setLowInput] = useState<string>('2392.20');
  const [label, setLabel] = useState<string>('XAU/USD');
  const [precision, setPrecision] = useState<number>(2);
  const [activeTab, setActiveTab] = useState<'results' | 'chart' | 'guide' | 'history'>('results');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copiedMessage, setCopiedMessage] = useState<boolean>(false);
  const [importStatus, setImportStatus] = useState<{ success?: boolean; text?: string } | null>(null);

  // Load history & configurations from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('trading_formula_history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error('Failed to parse history:', e);
      }
    }
    
    const savedLang = localStorage.getItem('trading_formula_lang');
    if (savedLang === 'uz' || savedLang === 'en') {
      setLang(savedLang);
    }

    const savedTheme = localStorage.getItem('trading_formula_theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme as Theme);
    }
  }, []);

  // Save history to localStorage
  const saveHistoryToStorage = (newHistory: HistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('trading_formula_history', JSON.stringify(newHistory));
  };

  const handleLanguageToggle = () => {
    const nextLang = lang === 'uz' ? 'en' : 'uz';
    setLang(nextLang);
    localStorage.setItem('trading_formula_lang', nextLang);
  };

  const handleThemeToggle = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('trading_formula_theme', nextTheme);
  };

  const highVal = parseFloat(highInput);
  const lowVal = parseFloat(lowInput);
  const isValidInput = !isNaN(highVal) && !isNaN(lowVal) && highVal > lowVal && lowVal > 0;

  // Real-time calculated results
  const results: CalculationResults | null = isValidInput 
    ? calculateFormulas(highVal, lowVal)
    : null;

  // Apply preset trading asset values
  const handleApplyPreset = (preset: typeof ASSET_PRESETS[0]) => {
    setHighInput(preset.high.toString());
    setLowInput(preset.low.toString());
    setLabel(preset.symbol.split(' ')[0]);
    setPrecision(preset.precision);
  };

  // Switch precision
  const handlePrecisionChange = (val: number) => {
    setPrecision(val);
  };

  // Reset inputs
  const handleReset = () => {
    setHighInput('');
    setLowInput('');
    setLabel('');
  };

  // Add current calculation to history
  const handleSaveToHistory = () => {
    if (!results) return;
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString(),
      label: label.trim() || 'Asset',
      high: results.high,
      low: results.low,
      formula1: results.formula1,
      formula2: results.formula2
    };
    const updated = [newItem, ...history];
    saveHistoryToStorage(updated);
  };

  // Delete history item
  const handleDeleteHistoryItem = (id: string) => {
    const updated = history.filter(item => item.id !== id);
    saveHistoryToStorage(updated);
  };

  // Copy results for Telegram (formatted elegantly)
  const handleCopyTelegram = () => {
    if (!results) return;
    const shareText = generateTelegramText(
      label,
      results.high,
      results.low,
      results.formula1,
      results.formula2,
      precision,
      lang
    );
    
    navigator.clipboard.writeText(shareText).then(() => {
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2000);
    }).catch(err => {
      console.error('Copy failed:', err);
    });
  };

  // Export history as JSON
  const handleExportHistory = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `trading_formula_history_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import history from JSON
  const handleImportHistory = (event: ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = event.target.files?.[0];
    if (!file) return;

    fileReader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (Array.isArray(parsed)) {
          const updated = [...parsed, ...history];
          saveHistoryToStorage(updated);
          setImportStatus({ success: true, text: lang === 'uz' ? "Tarix muvaffaqiyatli tiklandi!" : "History imported successfully!" });
        } else {
          setImportStatus({ success: false, text: lang === 'uz' ? "Noto'g'ri fayl formati!" : "Invalid file format!" });
        }
      } catch (err) {
        setImportStatus({ success: false, text: lang === 'uz' ? "Faylni o'qishda xatolik!" : "Error parsing file!" });
      }
      setTimeout(() => setImportStatus(null), 3000);
    };
    fileReader.readAsText(file);
  };

  const t = translations[lang];

  // Colors based on theme
  const isDark = theme === 'dark';
  const bgMain = isDark ? 'bg-[#090d16] text-[#e2e8f0]' : 'bg-[#f8fafc] text-[#0f172a]';
  const bgCard = isDark ? 'bg-[#121824]/90 border-[#1e293b]' : 'bg-white border-[#e2e8f0]';
  const bgTabActive = isDark ? 'bg-[#1e293b] text-teal-400' : 'bg-teal-50 text-teal-700 font-semibold';
  const textMuted = isDark ? 'text-gray-400' : 'text-gray-500';
  const textHeading = isDark ? 'text-white' : 'text-slate-900';
  const borderLine = isDark ? 'border-[#1e293b]' : 'border-[#e2e8f0]';

  return (
    <div className={`min-h-screen ${bgMain} flex flex-col transition-colors duration-300`}>
      {/* Dynamic Header */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b ${borderLine} ${isDark ? 'bg-[#090d16]/80' : 'bg-white/80'} px-4 py-3 shadow-md`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2.5 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-xl text-white shadow-lg shadow-teal-500/20">
              <LineChart className="w-5 h-5" id="app_logo_icon" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <h1 className={`text-lg font-bold tracking-tight ${textHeading} font-display`}>
                  {t.title}
                </h1>
                <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-500 text-slate-900 rounded-md uppercase tracking-wide">
                  FX & Crypto
                </span>
              </div>
              <p className={`text-[11px] ${textMuted} hidden xs:block font-medium`}>
                {t.subtitle}
              </p>
            </div>
          </div>

          {/* Quick Language / Theme selectors resembling Android quick controls */}
          <div className="flex items-center space-x-1">
            {/* Lang toggle */}
            <button 
              onClick={handleLanguageToggle}
              className={`p-2 rounded-xl border ${borderLine} hover:scale-105 transition-all text-xs font-semibold flex items-center space-x-1`}
              title="Tilni o'zgartirish / Change Language"
              id="lang_toggle_btn"
            >
              <Languages className="w-4 h-4 text-emerald-500" />
              <span>{lang.toUpperCase()}</span>
            </button>

            {/* Theme toggle */}
            <button 
              onClick={handleThemeToggle}
              className={`p-2 rounded-xl border ${borderLine} hover:scale-105 transition-all`}
              title="Mavzuni o'zgartirish / Change Theme"
              id="theme_toggle_btn"
            >
              {isDark ? (
                <span className="text-amber-400 hover:text-amber-300 text-sm">☀️</span>
              ) : (
                <span className="text-indigo-600 hover:text-indigo-800 text-sm">🌙</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* LEFT COLUMN: Input controls & Presets (Grid 5/12 on large screens) */}
        <section className="lg:col-span-5 flex flex-col space-y-4">
          
          {/* Quick Presets Carousel representing Android chip list */}
          <div className={`p-4 rounded-2xl border ${bgCard} shadow-sm`}>
            <div className="flex items-center justify-between mb-3">
              <h2 className={`text-xs font-semibold uppercase tracking-wider ${textMuted} flex items-center gap-1.5`}>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Ssenariylar & Shonli Juftliklar
              </h2>
              <span className="text-[10px] bg-slate-800 text-slate-300 font-mono px-1.5 py-0.5 rounded">XAUUSD ready</span>
            </div>
            
            <div className="flex flex-wrap gap-1.5">
              {ASSET_PRESETS.map((p) => (
                <button
                  key={p.symbol}
                  onClick={() => handleApplyPreset(p)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 border ${
                    label === p.symbol.split(' ')[0]
                      ? 'bg-gradient-to-tr from-teal-500 to-emerald-500 text-white border-transparent shadow-md'
                      : isDark
                        ? 'bg-[#1a2333] hover:bg-[#253249] border-slate-800 text-slate-200'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                  } flex items-center space-x-1`}
                  id={`preset_${p.symbol.replace(/[^a-zA-Z0-9]/g, '_')}`}
                >
                  <span className="text-sm">{p.icon}</span>
                  <span>{p.symbol}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Calculator Input Form */}
          <div className={`p-5 rounded-2xl border ${bgCard} shadow-lg relative overflow-hidden flex-1 flex flex-col justify-between`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-dashed border-slate-800">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse"></span>
                  <h2 className={`font-bold text-sm uppercase tracking-wide ${textHeading}`}>
                    {t.inputHeader}
                  </h2>
                </div>
                <button 
                  onClick={handleReset}
                  className={`text-xs ${textMuted} hover:text-rose-400 font-semibold flex items-center space-x-1 px-2 py-1 rounded-lg hover:bg-rose-500/10 transition-colors`}
                  title="Tozalash"
                  id="reset_btn"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.clear}</span>
                </button>
              </div>

              {/* Asset Name / Label Row */}
              <div>
                <label className={`block text-xs font-bold ${textMuted} uppercase tracking-wider mb-1.5`}>
                  {t.labelPlaceholder}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-teal-400 text-xs font-bold">
                    $
                  </div>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder={t.labelPlaceholder}
                    className={`block w-full pl-8 pr-4 py-2.5 text-sm font-semibold rounded-xl border ${
                      isDark
                        ? 'bg-[#151c2c] border-slate-800 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-teal-400 focus:ring-1 focus:ring-teal-400/30'
                    } outline-none transition-all`}
                    id="asset_label_input"
                  />
                </div>
              </div>

              {/* High & Low Price Inputs */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-rose-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-rose-400" />
                    {t.highInput}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={highInput}
                    onChange={(e) => setHighInput(e.target.value)}
                    placeholder={t.highPlaceholder}
                    className={`block w-full px-4 py-3 text-base font-bold rounded-xl border ${
                      isDark
                        ? 'bg-[#151c2c] border-slate-800 text-white focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                    } outline-none transition-all text-center`}
                    id="high_price_input"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-teal-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5 text-teal-400" />
                    {t.lowInput}
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={lowInput}
                    onChange={(e) => setLowInput(e.target.value)}
                    placeholder={t.lowPlaceholder}
                    className={`block w-full px-4 py-3 text-base font-bold rounded-xl border ${
                      isDark
                        ? 'bg-[#151c2c] border-slate-800 text-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500/30'
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-teal-400 focus:ring-1 focus:ring-teal-400/30'
                    } outline-none transition-all text-center`}
                    id="low_price_input"
                  />
                </div>
              </div>

              {/* Decimal Precision Configuration (Essential for forex/XAUUSD pairs) */}
              <div className="pt-2">
                <label className={`block text-xs font-bold ${textMuted} uppercase tracking-wider mb-2 flex items-center justify-between`}>
                  <span>Sonli O'nkashlar ko'rinishi (Decimal Precision)</span>
                  <span className="text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                    .{precision} xona
                  </span>
                </label>
                <div className="grid grid-cols-7 gap-1">
                  {[0, 1, 2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handlePrecisionChange(num)}
                      className={`py-1 rounded-lg text-xs font-bold transition-all ${
                        precision === num
                          ? 'bg-teal-500 text-white shadow-sm'
                          : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                      id={`precision_${num}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
                <p className={`text-[10px] ${textMuted} mt-1.5`}>
                  * XAUUSD uchun 2, BTCUSDT uchun 1 yoki 2, valyuta juftliklari (EURUSD) uchun esa 5 darslik maqbul bo'ladi.
                </p>
              </div>
            </div>

            {/* Quick Math Summary Info */}
            <div className={`mt-4 p-3.5 rounded-xl ${isDark ? 'bg-[#151c2c]/80' : 'bg-slate-50'} border ${borderLine}`}>
              {isValidInput ? (
                <div>
                  <div className="flex justify-between items-center text-xs text-slate-300 font-semibold">
                    <span>Diapazon farqi (High - Low):</span>
                    <span className="font-mono text-amber-400 text-sm">
                      {(highVal - lowVal).toFixed(precision)} pips
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-slate-300 font-semibold mt-1.5">
                    <span>A qiymati (P / 3.73):</span>
                    <span className="font-mono text-emerald-400">
                      {((highVal - lowVal) / 3.73).toFixed(precision)}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-2">
                  <p className="text-xs text-amber-500 font-semibold">
                    ⚠️ Narxlar kiritilmadi yoki High narxi Low narxidan past!
                  </p>
                </div>
              )}
            </div>

            {/* Save & Clipboard Controls */}
            {isValidInput && results && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  onClick={handleSaveToHistory}
                  className="px-4 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center space-x-1"
                  id="save_history_action_btn"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span>{t.saveToHistory}</span>
                </button>
                <button
                  onClick={handleCopyTelegram}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 hover:shadow-sky-500/20 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center space-x-1"
                  id="copy_telegram_action_btn"
                >
                  {copiedMessage ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-200 animate-scale-up" />
                      <span className="text-emerald-200">{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Telegram kanali</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Tab Navigation & Output Results (Grid 7/12 on large screens) */}
        <section className="lg:col-span-7 flex flex-col space-y-4">
          
          {/* Custom Tabs */}
          <div className="flex p-1 bg-slate-900/60 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('results')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'results' ? bgTabActive : 'text-slate-400 hover:text-white'
              }`}
              id="tab_results"
            >
              <Layers3 className="w-3.5 h-3.5" />
              <span>{t.resultsTab}</span>
            </button>
            <button
              onClick={() => setActiveTab('chart')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'chart' ? bgTabActive : 'text-slate-400 hover:text-white'
              }`}
              id="tab_chart"
            >
              <LineChart className="w-3.5 h-3.5" />
              <span>{t.chartTab}</span>
            </button>
            <button
              onClick={() => setActiveTab('guide')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'guide' ? bgTabActive : 'text-slate-400 hover:text-white'
              }`}
              id="tab_guide"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Qo'llanma</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center space-x-1.5 ${
                activeTab === 'history' ? bgTabActive : 'text-slate-400 hover:text-white'
              }`}
              id="tab_history"
            >
              <History className="w-3.5 h-3.5" />
              <span>{t.historyTab} ({history.length})</span>
            </button>
          </div>

          {/* TAB CONTENT: 1. Results and Details */}
          {activeTab === 'results' && (
            <div className="space-y-4">
              {results ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Formula 1 Card */}
                  <div className={`p-5 rounded-2xl border ${bgCard} shadow-md flex flex-col justify-between hover:scale-[1.01] transition-all`}>
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-800">
                        <span className="px-2.5 py-1 text-[10px] font-bold bg-sky-500/10 text-sky-400 rounded-lg flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                          Standart
                        </span>
                        <h4 className="font-display font-bold text-xs text-sky-400">1-Formula</h4>
                      </div>

                      {/* Math details breakdown */}
                      <div className="mt-4 space-y-2.5 text-xs">
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>P (High - Low)</span>
                          <span className="font-mono font-semibold">{results.formula1.P.toFixed(precision)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>A (P / 3.73)</span>
                          <span className="font-mono font-semibold">{results.formula1.A.toFixed(precision)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>B (A + High)</span>
                          <span className="font-mono font-semibold">{results.formula1.B.toFixed(precision)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>C (P / 18)</span>
                          <span className="font-mono font-semibold">{results.formula1.C.toFixed(precision)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-800 bg-sky-500/5 p-3 rounded-xl border border-sky-500/20">
                      <p className="text-[10px] text-sky-400 font-bold uppercase tracking-wider mb-1">Target Maqsadli Narx (D)</p>
                      <div className="flex justify-between items-baseline">
                        <span className="text-2xl font-black font-mono text-sky-300">
                          {results.formula1.D.toFixed(precision)}
                        </span>
                        <span className="text-[10px] text-sky-400/80 font-medium">D = B - C</span>
                      </div>
                    </div>
                  </div>

                  {/* Formula 2 Card */}
                  <div className={`p-5 rounded-2xl border ${bgCard} shadow-md flex flex-col justify-between hover:scale-[1.01] transition-all`}>
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-800">
                        <span className="px-2.5 py-1 text-[10px] font-bold bg-amber-500/10 text-amber-400 rounded-lg flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                          Kengaytirilgan
                        </span>
                        <h4 className="font-display font-bold text-xs text-amber-400">2-Formula</h4>
                      </div>

                      {/* Math details breakdown */}
                      <div className="mt-4 space-y-2.5 text-xs">
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>P (High - Low)</span>
                          <span className="font-mono font-semibold">{results.formula2.P.toFixed(precision)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>A (P / 3.73)</span>
                          <span className="font-mono font-semibold">{results.formula2.A.toFixed(precision)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>2B (A × 4.73)</span>
                          <span className="font-mono font-semibold">{results.formula2.twoB.toFixed(precision)}</span>
                        </div>
                        <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-800/50">
                          <span className={`${textMuted}`}>C (P / 18)</span>
                          <span className="font-mono font-semibold">{results.formula2.C.toFixed(precision)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-800 bg-amber-500/5 p-3 rounded-xl border border-amber-500/20">
                      <p className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1">Target Keng Maqsadli Narx (2D)</p>
                      <div className="flex justify-between items-baseline">
                        <span className="text-2xl font-black font-mono text-amber-300">
                          {results.formula2.twoD.toFixed(precision)}
                        </span>
                        <span className="text-[10px] text-amber-400/80 font-medium">2D = 2B - C</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`p-12 text-center rounded-2xl border ${bgCard} ${textMuted}`}>
                  <DollarSign className="w-12 h-12 mx-auto text-amber-500/20 mb-3 animate-pulse" />
                  <p className="font-bold text-sm mb-1 text-slate-300">Natijalar hozircha bo'sh</p>
                  <p className="text-xs max-w-sm mx-auto">
                    Kalkulyator ishlashi uchun sahifaning chap qismida *High* (Maksimal) va *Low* (Minimal) munosib trading narxlarini kiriting.
                  </p>
                </div>
              )}

              {/* Dynamic Insight Card for calculated targets */}
              {results && (
                <div className={`p-4 rounded-xl border ${borderLine} ${isDark ? 'bg-indigo-505 bg-indigo-500/5' : 'bg-slate-50'}`}>
                  <div className="flex items-start space-x-3 text-xs">
                    <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-emerald-400 mb-1">📊 Treyder Ma'lumotnomasi:</h4>
                      <p className="text-slate-300 font-medium leading-relaxed">
                        Ushbu hisob-kitob orqali narx diapazoni olinadi va o'sish nuqtalaridagi breakout tendensiyasi hisoblanadi. Agar narx <b className="text-teal-400">{results.high.toFixed(precision)}</b> (High) darajasini ishonchli yorib o’tsa, <b className="text-sky-400">Target D ({results.formula1.D.toFixed(precision)})</b> va <b className="text-amber-400">Target 2D ({results.formula2.twoD.toFixed(precision)})</b> daryolari bozorning navbatdagi muhim qarshilik yoki foyda olish (Take Profit) darajalarini belgilab beradi.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: 2. Interactive Price Level Chart / Ladder */}
          {activeTab === 'chart' && (
            <div className={`p-5 rounded-2xl border ${bgCard} shadow-md`}>
              <div className="flex items-center justify-between pb-3.5 border-b border-dashed border-slate-800 mb-5">
                <div>
                  <h3 className={`font-bold text-sm ${textHeading} flex items-center gap-1.5`}>
                    <LineChart className="w-4 h-4 text-teal-400" />
                    Interactive Narxlar Narvoni (Trading Ladder)
                  </h3>
                  <p className={`text-[10px] ${textMuted} mt-0.5`}>High breakout sodir bo'lganda bozorning rivojlanish darajalari</p>
                </div>
                {results && (
                  <span className="text-[11px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-lg font-mono font-bold">
                    {label || 'Asset'} chart
                  </span>
                )}
              </div>

              {results ? (
                <div className="space-y-6">
                  {/* Vertical price level ladder styled elegantly */}
                  <div className="relative py-4 pr-10 pl-4 border-l-2 border-dashed border-slate-700 space-y-9">
                    
                    {/* Level 2D - Extended Goal */}
                    <div className="relative flex items-center group">
                      <div className="absolute -left-[9px] w-4 h-4 rounded-full bg-amber-500 border-4 border-[#090d16] z-10"></div>
                      <div className="w-full flex justify-between items-center pl-3.5">
                        <div>
                          <p className="text-xs font-black text-amber-400 flex items-center gap-1">
                            🎯 TARGET 2D (Kengaytirilgan Maqsad)
                            <span className="text-[9px] font-normal bg-amber-400/10 text-amber-300 px-1 py-0.2 rounded font-mono">2D = 2B - C</span>
                          </p>
                          <p className={`text-[10px] ${textMuted}`}>Uzoq muddatli breakout va trend davomiyligi darajasi</p>
                        </div>
                        <span className="font-mono text-base font-black text-amber-300 bg-amber-500/10 px-3 py-1 rounded-xl">
                          {results.formula2.twoD.toFixed(precision)}
                        </span>
                      </div>
                    </div>

                    {/* Level D - Formula 1 Goal */}
                    <div className="relative flex items-center group">
                      <div className="absolute -left-[9px] w-4 h-4 rounded-full bg-sky-400 border-4 border-[#090d16] z-10"></div>
                      <div className="w-full flex justify-between items-center pl-3.5">
                        <div>
                          <p className="text-xs font-black text-sky-450 text-sky-400 flex items-center gap-1">
                            🎯 TARGET D (Asosiy Maqsad)
                            <span className="text-[9px] font-normal bg-sky-400/10 text-sky-300 px-1 py-0.2 rounded font-mono">D = B - C</span>
                          </p>
                          <p className={`text-[10px] ${textMuted}`}>Birinchi muhim sotish yoki Take Profit nuqtasi</p>
                        </div>
                        <span className="font-mono text-base font-black text-sky-300 bg-sky-500/10 px-3 py-1 rounded-xl">
                          {results.formula1.D.toFixed(precision)}
                        </span>
                      </div>
                    </div>

                    {/* High Level input marker */}
                    <div className="relative flex items-center group">
                      <div className="absolute -left-[9px] w-4 h-4 rounded-full bg-rose-505 bg-rose-500 border-4 border-[#090d16] z-10"></div>
                      <div className="w-full flex justify-between items-center pl-3.5">
                        <div>
                          <p className="text-xs font-black text-rose-455 text-rose-400 flex items-center gap-1">
                            ⚠️ HIGH (Maksimal Narx)
                            <span className="text-[9px] font-normal bg-rose-400/10 text-rose-300 px-1 py-0.2 rounded">Breakout Trigger</span>
                          </p>
                          <p className={`text-[10px] ${textMuted}`}>Bu darajani yorib o'tish hisobni faollashtiradi</p>
                        </div>
                        <span className="font-mono text-base font-black text-rose-300 bg-rose-500/15 px-3 py-1 rounded-xl">
                          {results.high.toFixed(precision)}
                        </span>
                      </div>
                    </div>

                    {/* Low Level input marker */}
                    <div className="relative flex items-center group">
                      <div className="absolute -left-[9px] w-4 h-4 rounded-full bg-teal-505 bg-teal-505 bg-teal-500 border-4 border-[#090d16] z-10"></div>
                      <div className="w-full flex justify-between items-center pl-3.5">
                        <div>
                          <p className="text-xs font-black text-teal-400">
                            📉 LOW (Minimal Narx)
                          </p>
                          <p className={`text-[10px] ${textMuted}`}>Diapazonning eng quyi tayanch nuqtasi</p>
                        </div>
                        <span className="font-mono text-base font-bold text-teal-300 bg-teal-500/15 px-3 py-1 rounded-xl">
                          {results.low.toFixed(precision)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary math table list */}
                  <div className={`p-4 rounded-xl ${isDark ? 'bg-[#151c2c]' : 'bg-slate-50'} border ${borderLine} text-xs space-y-2`}>
                    <p className="font-bold mb-2 text-slate-300 uppercase tracking-wider text-[10px]">📊 Hisoblangan ichki ko'rsatkichlar sharhi:</p>
                    <div className="grid grid-cols-2 gap-3 font-mono">
                      <div className="p-2 bg-slate-800/40 rounded-lg flex justify-between">
                        <span className="text-slate-400">P (Range):</span>
                        <span className="text-emerald-400 font-bold">{results.formula1.P.toFixed(precision)}</span>
                      </div>
                      <div className="p-2 bg-slate-800/40 rounded-lg flex justify-between">
                        <span className="text-slate-400">A (Ratio):</span>
                        <span className="text-emerald-400 font-bold">{results.formula1.A.toFixed(precision)}</span>
                      </div>
                      <div className="p-2 bg-slate-800/40 rounded-lg flex justify-between">
                        <span className="text-slate-400">B (High+A):</span>
                        <span className="text-sky-400 font-bold">{results.formula1.B.toFixed(precision)}</span>
                      </div>
                      <div className="p-2 bg-slate-800/40 rounded-lg flex justify-between">
                        <span className="text-slate-400">C (P/18):</span>
                        <span className="text-pink-400 font-bold">{results.formula1.C.toFixed(precision)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className={`p-10 text-center rounded-2xl border ${bgCard} ${textMuted}`}>
                  <LineChart className="w-12 h-12 mx-auto text-teal-500/25 mb-2" />
                  <p className="font-bold text-sm mb-1 text-slate-300">Grafika faol emas</p>
                  <p className="text-xs">
                    Diapazon shonlari bo'yicha narvonni ko'rish va trading darajalarini visual anglash uchun tegishli sonlarni kiriting.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: 3. Formula Guide / Step Explanation */}
          {activeTab === 'guide' && (
            <div className={`p-5 rounded-2xl border ${bgCard} shadow-md space-y-4`}>
              <div className="flex items-center space-x-2 pb-3 border-b border-dashed border-slate-800">
                <HelpCircle className="w-5 h-5 text-emerald-400" />
                <h3 className={`font-bold text-sm ${textHeading} font-display`}>
                  Formulaning Matematik Tushuntirishi
                </h3>
              </div>
              
              <div className="text-xs space-y-3.5 text-slate-305 leading-relaxed text-slate-300">
                <p>
                  Ushbu hisob-kitob tizimi bozorning ma'lum bir vaqt oralig'idagi maksimal (<b>High</b>) va minimal (<b>Low</b>) narxlari orasidagi munosabatni o'rganadi.
                </p>

                <div className={`p-4 rounded-xl ${isDark ? 'bg-[#151c2c]' : 'bg-slate-50'} font-semibold border ${borderLine} space-y-3`}>
                  <p className="text-teal-400 uppercase tracking-wider text-[10px]">🔷 1-Formula (Standart targets):</p>
                  <ul className="space-y-1.5 list-disc pl-4 font-mono text-[11px] text-slate-200">
                    <li><span className="text-amber-400">P = High - Low</span> (Tanlangan davrdagi jami narx o'zgarishi)</li>
                    <li><span className="text-amber-400">A = P / 3.73</span> (Maxsus nisbiy koeffitsiyent darajasi)</li>
                    <li><span className="text-amber-400">B = A + High</span> (Yuqoriga uzatilgan boshlang'ich maqsad)</li>
                    <li><span className="text-amber-400">C = P / 18</span> (Vibratsiya bo'yicha orqaga chekinish tuzatishi)</li>
                    <li><span className="text-emerald-400 font-bold">🎯 D = B - C</span> (Target - Birinchi darajali Maqsad)</li>
                  </ul>
                </div>

                <div className={`p-4 rounded-xl ${isDark ? 'bg-[#151c2c]' : 'bg-slate-100'} font-semibold border ${borderLine} space-y-3`}>
                  <p className="text-amber-400 uppercase tracking-wider text-[10px]">🔶 2-Formula (Kengaytirilgan targets):</p>
                  <p className="mb-2 leading-tight text-[11px] text-slate-300">
                    Kengaytirilgan variantda <b>A</b> koeffitsiyentni 4.73 ko'paytuvchi orqali yanada kuchliroq bo'lgan ikkinchi daraja <b>2B</b> hisoblanadi.
                  </p>
                  <ul className="space-y-1.5 list-disc pl-4 font-mono text-[11px] text-slate-200">
                    <li><span className="text-sky-400">2B = A × 4.73</span> (Xavfsizlik & trend quvvati yangi kengligi)</li>
                    <li><span className="text-emerald-400 font-bold">🎯 2D = 2B - C</span> (Ikkinchi yirik Breakout maqsadi)</li>
                  </ul>
                </div>

                <div className="p-3.5 bg-emerald-500/5 rounded-xl border border-emerald-500/20">
                  <h4 className="font-bold text-emerald-400 mb-1">💡 Amaliy foydalanish usuli:</h4>
                  <p className="text-[11px] text-slate-300">
                    Siz ushbu kalkulyatorda H4, H1 yoki kunlik svechalarning <b>High</b> va <b>Low</b> ko'rsatkichlarini kiritishingiz mumkin. Agar navbatdagi svechalar trendni High narxdan yuqoriga kuch bilan tortib ketsa, hisoblangan <b>D</b> va <b>2D</b> narx daryolari siz uchun ajoyib narxi yetib borishi mumkin bo'lgan <b>Take Profit (TP)</b> nuqtalari hisoblanadi.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: 4. History Logs & Export/Import */}
          {activeTab === 'history' && (
            <div className={`p-5 rounded-2xl border ${bgCard} shadow-md space-y-4`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-dashed border-slate-800">
                <div>
                  <h3 className={`font-bold text-sm ${textHeading} flex items-center gap-1.5`}>
                    <History className="w-4 h-4 text-teal-400" />
                    {t.historyTitle}
                  </h3>
                  <p className={`text-[10px] ${textMuted} mt-0.5`}>Siz tomondan muhrlangan barcha tradelar tarixi</p>
                </div>
                
                {history.length > 0 && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={handleExportHistory}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all flex items-center gap-1"
                      title="Yuklab olish (JSON)"
                      id="export_history_btn"
                    >
                      <Download className="w-3 h-3" />
                      <span>Eksport</span>
                    </button>
                    <label 
                      className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all flex items-center gap-1"
                      title="Tiklash (JSON)"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Import</span>
                      <input 
                        type="file" 
                        accept=".json" 
                        onChange={handleImportHistory} 
                        className="hidden" 
                        id="import_history_file_input"
                      />
                    </label>
                  </div>
                )}
              </div>

              {importStatus && (
                <div className={`p-3 text-xs rounded-xl font-bold text-center ${
                  importStatus.success ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {importStatus.text}
                </div>
              )}

              {history.length === 0 ? (
                <div className={`p-10 text-center rounded-xl ${isDark ? 'bg-[#151c2c]/40' : 'bg-slate-100/50'} border ${borderLine}`}>
                  <History className="w-8 h-8 text-slate-650 mx-auto opacity-30 mb-2" />
                  <p className="text-xs text-slate-400 font-semibold">{t.noHistory}</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {history.map((item) => (
                    <div 
                      key={item.id} 
                      className={`p-4 rounded-xl border ${borderLine} ${isDark ? 'bg-[#151c2c]/75 hover:bg-[#1a2337]' : 'bg-slate-50/75 hover:bg-slate-100/70'} transition-all`}
                    >
                      <div className="flex justify-between items-start mb-2 pb-2 border-b border-slate-800/50">
                        <div>
                          <span className="px-2 py-0.5 bg-gradient-to-r from-teal-500 to-emerald-400 text-slate-900 rounded-lg text-[10px] font-black mr-2">
                            {item.label}
                          </span>
                          <span className={`text-[10px] ${textMuted} font-semibold font-mono`}>
                            {item.timestamp}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteHistoryItem(item.id)}
                          className="text-slate-400 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition-colors"
                          title="Tarixdan o'chirish"
                          id={`delete_history_${item.id}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 xs:grid-cols-4 gap-2 text-xs font-mono mb-2">
                        <div className="p-1.5 bg-slate-900/40 rounded-lg">
                          <p className="text-[10px] text-slate-400">High</p>
                          <p className="font-bold text-rose-400">{item.high.toFixed(precision)}</p>
                        </div>
                        <div className="p-1.5 bg-slate-900/40 rounded-lg">
                          <p className="text-[10px] text-slate-400">Low</p>
                          <p className="font-bold text-teal-400">{item.low.toFixed(precision)}</p>
                        </div>
                        <div className="p-1.5 bg-slate-900/40 rounded-lg">
                          <p className="text-[10px] text-sky-400 font-bold">🎯 Target D</p>
                          <p className="font-bold text-sky-305 text-sky-450">{item.formula1.D.toFixed(precision)}</p>
                        </div>
                        <div className="p-1.5 bg-slate-900/40 rounded-lg">
                          <p className="text-[10px] text-amber-500 font-bold">🎯 Target 2D</p>
                          <p className="font-bold text-amber-305 text-amber-500">{item.formula2.twoD.toFixed(precision)}</p>
                        </div>
                      </div>

                      {/* Micro actions inside item */}
                      <div className="flex justify-end space-x-1 border-t border-slate-900/40 pt-1.5">
                        <button
                          onClick={() => {
                            setHighInput(item.high.toString());
                            setLowInput(item.low.toString());
                            setLabel(item.label);
                            setActiveTab('results');
                          }}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-slate-300 rounded-lg transition-all"
                          id={`restore_history_item_${item.id}`}
                        >
                          Tahrirlashga olish
                        </button>
                        <button
                          onClick={() => {
                            const shareText = generateTelegramText(
                              item.label,
                              item.high,
                              item.low,
                              item.formula1,
                              item.formula2,
                              precision,
                              lang
                            );
                            navigator.clipboard.writeText(shareText);
                            setCopiedMessage(true);
                            setTimeout(() => setCopiedMessage(false), 2000);
                          }}
                          className="px-2 py-1 bg-sky-550 bg-sky-600/20 text-[10px] font-bold text-sky-400 hover:bg-sky-600/30 rounded-lg transition-all flex items-center space-x-0.5"
                          id={`share_history_item_${item.id}`}
                        >
                          <Copy className="w-2.5 h-2.5" />
                          <span>Telegram</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

      </main>

      {/* Decorative Android bottom bar indicators */}
      <footer className={`mt-auto text-center py-4 border-t ${borderLine} ${isDark ? 'bg-[#0b0e17]' : 'bg-slate-100'} text-xs font-semibold`}>
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className={`${textMuted}`}>
            🚀 Mashhur forex juftliklari, kripto & oltin tahlillari uchun professional yechim.
          </p>
          <div className="flex items-center space-x-2 text-xs font-mono">
            <Smartphone className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-emerald-400 font-bold">Android Web Applet v3.0</span>
            <span className={`${textMuted}`}>|</span>
            <span className="text-slate-400">Trading Level Engine</span>
          </div>
        </div>
      </footer>

      {/* Floating alert for clipboard copy confirmation */}
      {copiedMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#121c2c] border border-sky-500 shadow-2xl shadow-sky-500/10 text-white font-bold text-xs px-5.5 py-3.5 rounded-2xl flex items-center space-x-2 animate-bounce">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Telegram uchun nusxa muvaffaqiyatli saqlandi! Clipboard OK</span>
        </div>
      )}
    </div>
  );
}
