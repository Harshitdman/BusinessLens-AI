import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  FileSpreadsheet,
  HeartPulse,
  Languages,
  Mic,
  Moon,
  ShieldAlert,
  Sun,
  Upload,
} from 'lucide-react';
import { DEMO_QUESTIONS } from '../data/demoDataset';

interface LandingPageProps {
  onExploreDemo: (initialQuestion?: string) => void;
  onStartUpload: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const PREVIEW_QA: Record<string, { answer: string; simpleHindi: string }> = {
  'Mere business ka profit kitna hai?': {
    answer:
      'Q4 Demo Period mein Total Revenue ₹3,25,501 hai, Purchase Cost ₹2,73,784, aur Gross Profit ₹51,717 (15.9% margin). Operating Expenses ₹1,61,400 hatane ke baad Net Profit -₹1,09,683 dikh raha hai kyunki December mein Electricity (₹8,900) aur Transport (₹7,800) spike hua aur Amul Butter 500g ke recent batches loss mein bike.',
    simpleHindi:
      'आपकी दुकान ने कुल ₹3,25,501 का सामान बेचा, लेकिन सामान खरीदने और दुकान के खर्च (बिजली, किराया, सैलरी) जोड़कर इस समय घाटा दिख रहा है। बिजली और गाड़ी का खर्च अचानक बढ़ा है और अमूल बटर खरीद से सस्ते में बिक रहा है।',
  },
  'Sabse profitable product kaunsa hai?': {
    answer:
      'India Gate Basmati Rice 5kg sabse zyada revenue (₹72,830) aur profit (₹12,440, 17.1% margin) de raha hai. Uske baad Aashirvaad Atta 10kg top performer hai.',
    simpleHindi:
      'इंडिया गेट बासमती चावल 5 किलो आपकी दुकान का सबसे कमाई वाला सामान है। इसे बेचकर आपको सबसे ज़्यादा मुनाफा (₹12,440) बचा है।',
  },
  'Kis customer se payment lena baaki hai?': {
    answer:
      'Total Pending Udhaar ₹53,932 hai: Sharma Provision Store par ₹24,416 (31 din overdue), Patel Traders par ₹21,116 (22 din overdue), aur Mahesh Kirana Store par ₹8,400 baaki hai.',
    simpleHindi:
      'तीन ग्राहकों से कुल ₹53,932 उधार वापस लेना बाकी है। सबसे ज़्यादा पैसा शर्मा प्रोविज़न स्टोर (₹24,416) और पटेल ट्रेडर्स (₹21,116) पर अटका है।',
  },
};

export const LandingPage: React.FC<LandingPageProps> = ({
  onExploreDemo,
  onStartUpload,
  theme,
  onToggleTheme,
}) => {
  const [selectedPreviewQ, setSelectedPreviewQ] = useState<string>(DEMO_QUESTIONS[0].question);
  const [showSimple, setShowSimple] = useState(false);

  const previewEntry = PREVIEW_QA[selectedPreviewQ] ?? PREVIEW_QA[DEMO_QUESTIONS[0].question];

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            Business Lens AI
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Capabilities
            </a>
            <a href="#interactive-demo" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Live Preview
            </a>
            <a href="#how-it-works" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#benefits" className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              For MSMEs
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onExploreDemo()}
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore Live Demo
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main id="top">
        <section className="mx-auto max-w-7xl px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8">
              <div className="space-y-5">
                <p className="text-xs font-medium tracking-wide text-emerald-700 dark:text-emerald-400">
                  Built for Indian Retailers, Wholesalers &amp; Distributors
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                >
                  Your Business Data Speaks. AI Understands.
                </h1>
                <p className="text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
                  Turn Excel and CSV billing sheets into clear profit intelligence, overdue payment alerts, and Hindi, Hinglish, or English decisions in under 30 seconds.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onExploreDemo()}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore Live Demo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onStartUpload}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Upload Excel / CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={onToggleTheme}
                    aria-label="Toggle color theme"
                    className="p-3 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white border border-slate-200 dark:border-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span>Supports .xlsx, .xls &amp; .csv</span>
                  <span aria-hidden="true">·</span>
                  <span>Hindi, Hinglish &amp; English Voice</span>
                  <span aria-hidden="true">·</span>
                  <span>Deterministic INR Calculations</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[280px] lg:min-h-[380px] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900">
                <img
                  src="/src/assets/images/hero_vyapar_workspace_1797583863223.jpg"
                  alt="Indian business owner analyzing wholesale sales and profit trends on a laptop"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                  <p className="text-xs font-medium text-emerald-300">Turn Business Data Into Business Decisions</p>
                  <p className="mt-1 text-sm text-slate-200">
                    Exact financial math separated from Gemini AI explanations — zero fabricated figures.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive AI Demo Preview */}
        <section id="interactive-demo" className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-semibold tracking-wide text-emerald-700 dark:text-emerald-400">
                  Interactive AI Preview · Demo Data
                </p>
                <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Ask your business ledger in everyday Hindi or Hinglish.
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Click any sample question below to preview how Business Lens AI turns Shree Ganesh Kirana Mart’s billing sheets into plain-language answers, or open the full Live Demo workspace.
                </p>
                <div className="space-y-2 pt-2">
                  {Object.keys(PREVIEW_QA).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setSelectedPreviewQ(q)}
                      className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                        selectedPreviewQ === q
                          ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-600 dark:border-emerald-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-7 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Sample Dataset Preview · DEMO DATA</p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                      Shree Ganesh Kirana &amp; Wholesale Mart
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setShowSimple(false)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        !showSimple
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Hinglish Analyst
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSimple(true)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        showSimple
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Explain Like I’m 10
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Owner Question</div>
                  <p className="text-base font-semibold text-slate-900 dark:text-white">{selectedPreviewQ}</p>
                  <div className="pt-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                    {showSimple ? 'Simple Hindi Explanation' : 'Grounded Business Answer'}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
                    {showSimple ? previewEntry.simpleHindi : previewEntry.answer}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Includes live charts, anomaly alerts &amp; voice chat inside workspace
                  </span>
                  <button
                    type="button"
                    onClick={() => onExploreDemo(selectedPreviewQ)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Ask Live Gemini on This Question</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Core Capabilities Bento */}
        <section id="features" className="mx-auto max-w-7xl px-6 py-16">
          <div className="max-w-2xl space-y-3 mb-10">
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Platform Capabilities</p>
            <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything a shop owner needs to run a tighter, more profitable business.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <Languages className="w-4 h-4" />
                  <span className="text-xs font-semibold">01. Conversational &amp; Voice AI Analyst</span>
                </div>
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  Speak or type in Hindi, Hinglish, or English
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Ask about today’s sales, product-wise margins, pending customer payments, or next-month focus. Includes microphone voice input, spoken replies, and one-click “Explain Like I’m 10” simple Hindi summaries.
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">3 Languages</div>
                  <div className="text-slate-500 dark:text-slate-400">Hindi, Hinglish, English</div>
                </div>
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Voice Ready</div>
                  <div className="text-slate-500 dark:text-slate-400">Mic + Audio Playback</div>
                </div>
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Zero Guessing</div>
                  <div className="text-slate-500 dark:text-slate-400">Deterministic Math</div>
                </div>
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">Missing-Data Aware</div>
                  <div className="text-slate-500 dark:text-slate-400">Honest Gap Disclosure</div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <HeartPulse className="w-4 h-4" />
                <span className="text-xs font-semibold">02. Business Health Score</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                0–100 Diagnostic Scoreboard
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Evaluates Financial, Sales, Inventory, and Payment health separately—never inventing arbitrary numbers when columns are absent.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <ShieldAlert className="w-4 h-4" />
                <span className="text-xs font-semibold">03. Smart Problem Detection</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Catches silent profit leaks automatically
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Detects duplicate invoices, negative-margin SKUs, overdue udhaar, expense spikes, low stock, slow-moving items, and entry errors.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <FileSpreadsheet className="w-4 h-4" />
                <span className="text-xs font-semibold">04. Smart Excel &amp; CSV Mapping</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Works with Tally, Vyapar &amp; custom sheets
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Upload multiple `.xlsx`, `.xls`, or `.csv` files. Auto-detects dates, rates, stock, and ledgers with full manual column mapping.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-3">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <BarChart3 className="w-4 h-4" />
                <span className="text-xs font-semibold">05. 7 Downloadable Reports</span>
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Instant PDF &amp; Excel Exports
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Export Daily Sales, Monthly Business, P&amp;L, Inventory, Customer Outstanding, Expense, and Health reports in one click.
              </p>
            </div>
          </div>
        </section>

        {/* How It Works & Benefits Split */}
        <section id="how-it-works" className="border-t border-slate-200 dark:border-slate-800 py-16">
          <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <img
                  src="/src/assets/images/feature_indian_retail_1797583864033.jpg"
                  alt="Modern Indian retail store counter with organized inventory and digital tablet"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div id="benefits" className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">How Business Lens AI Works</p>
                <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  From raw spreadsheet to clear action in 4 steps.
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">01. Upload Data</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">Drop Excel or CSV exports</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Your original file stays untouched; columns are mapped automatically.
                  </p>
                </div>
                <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">02. Ask in Hindi or English</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">Type or use the Voice Mic</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Ask naturally like talking to your CA or store manager.
                  </p>
                </div>
                <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">03. Spot Hidden Problems</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">Audit alerts &amp; Health Score</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    See exact rows causing duplicate bills, losses, or stuck cash.
                  </p>
                </div>
                <div className="space-y-1.5 border-t border-slate-200 dark:border-slate-800 pt-4">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">04. Take Clear Action</div>
                  <div className="text-base font-semibold text-slate-900 dark:text-white">Follow prioritized next steps</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Get Critical, Important, and Growth actions backed by your numbers.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onExploreDemo()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Mic className="w-4 h-4" />
                  <span>Try Live Demo Now</span>
                </button>
                <button
                  type="button"
                  onClick={onStartUpload}
                  className="text-sm font-semibold text-slate-900 dark:text-white underline underline-offset-4 hover:text-emerald-600 cursor-pointer"
                >
                  Or upload your own Excel/CSV file
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="mx-auto max-w-7xl px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>Business Lens AI · Turn Business Data Into Business Decisions</span>
          <span>Deterministic Financial Engine + Gemini AI Analyst</span>
        </div>
      </footer>
    </div>
  );
};
