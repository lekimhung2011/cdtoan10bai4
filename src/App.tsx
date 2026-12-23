import { useEffect, useState } from 'react';
import { BookOpen, Moon, Sun, Languages, BookA } from 'lucide-react';
import { LESSON_META, UI_STRINGS } from './data/lessonData';
import { TheoryTab } from './components/TheoryTab';
import { SolverLabTab } from './components/SolverLabTab';
import { TextbookTab } from './components/TextbookTab';
import { PracticeTab } from './components/PracticeTab';
import { TutorTab } from './components/TutorTab';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { stopSpeaking } from './lib/speech';
import { runLatexToSpeechTests } from './lib/latexToSpeech';

type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';
type Lang = 'vi' | 'en';

const LANG_KEY = 'toan10_b4_lang_v1';
const THEME_KEY = 'toan10_b4_theme_v1';
const FONT_KEY = 'toan10_b4_fontsize_v1';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [fontScale, setFontScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_KEY));
      return saved >= 14 && saved <= 20 ? saved : 16;
    } catch {
      return 16;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('tab1');
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [focusCanvas, setFocusCanvas] = useState<string | null>(null);
  const [pendingTutorPrompt, setPendingTutorPrompt] = useState<{
    text: string;
    title: string;
    nonce: number;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    if (lang !== 'en') {
      setGlossaryOpen(false);
      stopSpeaking();
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_KEY, String(fontScale));
    } catch {
      // ignore
    }
    document.documentElement.style.fontSize = `${fontScale}px`;
  }, [fontScale]);

  useEffect(() => {
    if (import.meta.env.DEV) {
      runLatexToSpeechTests();
    }
  }, []);

  const handleAskTutor = (text: string, title: string) => {
    setPendingTutorPrompt({ text, title, nonce: Date.now() });
    setActiveTab('tab5');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToCanvas = (canvasType: string) => {
    setActiveTab('tab1');
    setFocusCanvas(canvasType);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'tab1', label: UI_STRINGS.tab1[lang] },
    { id: 'tab2', label: UI_STRINGS.tab2[lang] },
    { id: 'tab3', label: UI_STRINGS.tab3[lang] },
    { id: 'tab4', label: UI_STRINGS.tab4[lang] },
    { id: 'tab5', label: UI_STRINGS.tab5[lang] },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
          <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate min-w-0">
            {LESSON_META.title[lang]}
          </h1>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Formula Drawer trigger */}
            <button
              type="button"
              onClick={() => setFormulaOpen(true)}
              className="min-h-[38px] px-2.5 sm:px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              aria-label={UI_STRINGS.formulaSheet[lang]}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">{UI_STRINGS.formulaSheet[lang]}</span>
            </button>

            {/* Glossary (English mode ONLY) */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                className="min-h-[38px] px-2.5 sm:px-3 rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-xs font-semibold text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-900/50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                aria-label="Open Glossary"
              >
                <BookA className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Glossary</span>
              </button>
            )}

            {/* Font size A- / A+ */}
            <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.max(14, s - 1))}
                className="min-h-[36px] px-2 text-xs font-semibold hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
                aria-label="Decrease font size"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => setFontScale((s) => Math.min(20, s + 1))}
                className="min-h-[36px] px-2 text-xs font-semibold border-l border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-700 cursor-pointer"
                aria-label="Increase font size"
              >
                A+
              </button>
            </div>

            {/* VI | EN Language Toggle */}
            <button
              type="button"
              onClick={() => setLang((p) => (p === 'vi' ? 'en' : 'vi'))}
              className="min-h-[38px] px-2.5 sm:px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
              aria-label="Toggle Vietnamese and English"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'VI | en' : 'vi | EN'}</span>
            </button>

            {/* Dark mode toggle */}
            <button
              type="button"
              onClick={() => setDark((p) => !p)}
              className="min-h-[38px] w-[38px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center justify-center cursor-pointer"
              aria-label="Toggle light and dark theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* 5 Primary Navigation Tabs (horizontally scrollable on narrow screens) */}
        <nav
          className="border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900"
          aria-label="Main lesson sections"
        >
          <div className="max-w-6xl mx-auto px-2 sm:px-6 flex items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    stopSpeaking();
                    setActiveTab(tab.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`min-h-[44px] px-3 sm:px-4 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-sky-700 text-sky-800 dark:border-sky-400 dark:text-sky-300'
                      : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-6">
        {activeTab === 'tab1' && (
          <TheoryTab
            lang={lang}
            focusCanvas={focusCanvas}
            onClearFocusCanvas={() => setFocusCanvas(null)}
          />
        )}
        {activeTab === 'tab2' && <SolverLabTab lang={lang} />}
        {activeTab === 'tab3' && (
          <TextbookTab
            lang={lang}
            onAskTutor={handleAskTutor}
            onJumpToCanvas={handleJumpToCanvas}
          />
        )}
        {activeTab === 'tab4' && <PracticeTab lang={lang} />}
        {activeTab === 'tab5' && (
          <TutorTab
            lang={lang}
            pendingPrompt={pendingTutorPrompt}
            onConsumePendingPrompt={() => setPendingTutorPrompt(null)}
          />
        )}
      </main>

      {/* Slide-over Drawers */}
      <FormulaDrawer
        open={formulaOpen}
        onClose={() => setFormulaOpen(false)}
        lang={lang}
      />
      {lang === 'en' && (
        <GlossaryDrawer
          open={glossaryOpen}
          onClose={() => setGlossaryOpen(false)}
        />
      )}
    </div>
  );
}
