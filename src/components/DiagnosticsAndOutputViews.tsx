import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import {
  AdvisorRecommendation,
  AppSettings,
  ComputedBusinessAnalytics,
  LanguagePreference,
  ReportType,
} from '../types/business';
import { explainLikeTen, generateAiAdvisorRecommendations } from '../services/aiClient';
import {
  buildReportData,
  downloadExcelReport,
  downloadPdfReport,
} from '../engine/reportGenerator';

export const SmartAlertsView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [simpleMap, setSimpleMap] = useState<Record<string, { text?: string; loading?: boolean }>>({});

  const filtered = analytics.alerts.filter((a) =>
    severityFilter === 'all' ? true : a.severity === severityFilter
  );

  const handleExplainAlert = async (id: string, title: string, content: string) => {
    setSimpleMap((prev) => ({ ...prev, [id]: { loading: true } }));
    try {
      const text = await explainLikeTen({ topic: title, content, analytics });
      setSimpleMap((prev) => ({ ...prev, [id]: { text, loading: false } }));
    } catch (err) {
      setSimpleMap((prev) => ({
        ...prev,
        [id]: { text: err instanceof Error ? err.message : 'Unable to simplify right now.', loading: false },
      }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Smart Business Problem Detection ({analytics.alerts.length})
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Deterministic anomaly detection across billing, margins, stock, expenses, and customer payments
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg self-start">
          {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer ${
                severityFilter === sev
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
          No alerts match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((alert) => {
            const simple = simpleMap[alert.id];
            return (
              <div
                key={alert.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold ${
                        alert.severity === 'critical'
                          ? 'text-red-600 dark:text-red-400'
                          : alert.severity === 'warning'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {alert.severity.toUpperCase()}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {alert.title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    disabled={simple?.loading}
                    onClick={() =>
                      void handleExplainAlert(
                        alert.id,
                        alert.title,
                        `${alert.whatHappened} ${alert.whyImportant} ${alert.nextAction}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{simple?.loading ? 'Explaining...' : 'Explain Like I’m 10'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-500 dark:text-slate-400">1. What happened?</div>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{alert.whatHappened}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-500 dark:text-slate-400">2. Why is it important?</div>
                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{alert.whyImportant}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-slate-500 dark:text-slate-400">3. Supporting data</div>
                    <p className="font-mono text-slate-700 dark:text-slate-300 leading-relaxed">{alert.supportingData}</p>
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-400">4. What should you do next?</div>
                    <p className="font-medium text-slate-900 dark:text-white leading-relaxed">{alert.nextAction}</p>
                  </div>
                </div>

                {simple?.text && (
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200">
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">सरल हिंदी में: </span>
                    {simple.text}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const AdvisorView: React.FC<{
  analytics: ComputedBusinessAnalytics;
  language: LanguagePreference;
}> = ({ analytics, language }) => {
  const [aiRecs, setAiRecs] = useState<AdvisorRecommendation[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recs = aiRecs ?? analytics.baselineRecommendations;

  const refreshWithGemini = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await generateAiAdvisorRecommendations({ language, analytics });
      if (list.length > 0) setAiRecs(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate AI strategy.');
    } finally {
      setLoading(false);
    }
  };

  const priorities: Array<AdvisorRecommendation['priority']> = [
    'Critical',
    'Important',
    'Growth Opportunity',
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            AI Business Advisor — What Should I Do Next?
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Prioritized action plan grounded strictly in your uploaded business data
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => void refreshWithGemini()}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 self-start"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Generating Gemini Plan...' : 'Generate Gemini Action Plan'}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 text-xs text-red-700 dark:text-red-300">
          {error} (Showing deterministic rule-based recommendations below.)
        </div>
      )}

      <div className="space-y-6">
        {priorities.map((prio) => {
          const items = recs.filter((r) => r.priority === prio);
          if (items.length === 0) return null;
          return (
            <div key={prio} className="space-y-3">
              <h2
                className={`text-sm font-bold ${
                  prio === 'Critical'
                    ? 'text-red-600 dark:text-red-400'
                    : prio === 'Important'
                      ? 'text-amber-600 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {prio}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5"
                  >
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.rationale}
                    </p>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 pt-1">
                      Data Basis: {item.metricBasis}
                    </div>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white">
                      Next Step: {item.nextStep}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BusinessHealthView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => {
  const { healthScore } = analytics;
  const score = healthScore.overallScore;
  const strokeDash = score !== null ? (score / 100) * 283 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          AI Business Health Score
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Transparent 0–100 health diagnostics. Missing columns are never guessed.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Overall Gauge */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-40 h-40 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-slate-200 dark:text-slate-800"
              />
              {score !== null && (
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${strokeDash} 283`}
                  className={
                    score >= 75
                      ? 'text-emerald-600'
                      : score >= 55
                        ? 'text-amber-500'
                        : 'text-red-600'
                  }
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
                {score !== null ? score : '--'}
              </span>
              <span className="text-xs text-slate-500">/ 100</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {healthScore.gradeLabel}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Confidence: {healthScore.confidence.toUpperCase()}
            </div>
          </div>
        </div>

        {/* Sub-Scores */}
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {healthScore.subScores.map((sub) => (
            <div
              key={sub.key}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {sub.label}
                  </span>
                  <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-white">
                    {sub.score !== null ? `${sub.score}/100` : 'N/A'}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      sub.score === null
                        ? 'bg-slate-300 dark:bg-slate-700'
                        : sub.score >= 75
                          ? 'bg-emerald-600'
                          : sub.score >= 55
                            ? 'bg-amber-500'
                            : 'bg-red-600'
                    }`}
                    style={{ width: `${sub.score ?? 0}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{sub.summary}</p>
              <div className="text-xs text-slate-400">
                {!sub.available
                  ? 'Missing required data'
                  : sub.isEstimate
                    ? 'Estimated (partial columns)'
                    : 'Verified from full metrics'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Drivers, Risks & Missing Data */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            What Influenced the Score
          </h2>
          {healthScore.drivers.length > 0 ? (
            <ul className="space-y-2 text-xs">
              {healthScore.drivers.map((d) => (
                <li key={d.label} className="space-y-0.5">
                  <div className="font-semibold text-slate-800 dark:text-slate-200">
                    {d.label} ({d.impact})
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">{d.detail}</div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">Not enough mapped columns to list drivers.</p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Risk Analysis
          </h2>
          {healthScore.risks.length > 0 ? (
            <ul className="space-y-2 text-xs text-red-700 dark:text-red-300 list-disc pl-4">
              {healthScore.risks.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              No major structural risks flagged from available metrics.
            </p>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
            Missing Information
          </h2>
          {healthScore.missingInformation.length > 0 ? (
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
              {healthScore.missingInformation.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              All core dimensions (Sales, Costs, Expenses, Inventory, Payments) are available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const REPORT_TYPES: Array<{ id: ReportType; label: string }> = [
  { id: 'daily_sales', label: 'Daily Sales Report' },
  { id: 'monthly_business', label: 'Monthly Business Report' },
  { id: 'profit_loss', label: 'Profit & Loss Report' },
  { id: 'inventory', label: 'Inventory Report' },
  { id: 'customer_outstanding', label: 'Customer Outstanding Report' },
  { id: 'expense', label: 'Expense Report' },
  { id: 'business_health', label: 'Business Health Report' },
];

export const ReportsView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({ analytics }) => {
  const [selectedType, setSelectedType] = useState<ReportType>('monthly_business');
  const [simpleText, setSimpleText] = useState<string | null>(null);
  const [loadingSimple, setLoadingSimple] = useState(false);

  const report = buildReportData(selectedType, analytics);

  const handleExplainReport = async () => {
    setLoadingSimple(true);
    try {
      const text = await explainLikeTen({
        topic: report.title,
        content: report.summaryBullets.join(' '),
        analytics,
      });
      setSimpleText(text);
    } catch (err) {
      setSimpleText(err instanceof Error ? err.message : 'Could not simplify report.');
    } finally {
      setLoadingSimple(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Reports &amp; Insights Generator
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Preview, simplify in Hindi, and download PDF or Excel reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loadingSimple}
            onClick={() => void handleExplainReport()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-lg cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{loadingSimple ? 'Explaining...' : 'Explain Like I’m 10'}</span>
          </button>
          <button
            type="button"
            onClick={() => downloadExcelReport(report)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-white bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Download Excel</span>
          </button>
          <button
            type="button"
            onClick={() => downloadPdfReport(report)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Report Selector Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.id}
            type="button"
            onClick={() => {
              setSelectedType(rt.id);
              setSimpleText(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              selectedType === rt.id
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      {simpleText && (
        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900 rounded-xl p-5 space-y-1.5">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            सरल हिंदी सारांश (Explain Like I’m 10)
          </div>
          <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{simpleText}</p>
        </div>
      )}

      {/* Report Preview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {report.title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{report.subtitle}</p>
          <ul className="pt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300 list-disc pl-4">
            {report.summaryBullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                {report.headers.map((h) => (
                  <th key={h} className="px-4 py-2.5 font-semibold whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {report.rows.length > 0 ? (
                report.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-2.5 whitespace-nowrap ${
                          typeof cell === 'number' ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={report.headers.length} className="px-4 py-6 text-center text-slate-500">
                    No rows available for this report with current uploaded data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const SettingsView: React.FC<{
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onResetToDemo: () => void;
  onClearAllData: () => void;
}> = ({ settings, onUpdateSettings, onResetToDemo, onClearAllData }) => (
  <div className="space-y-6 max-w-2xl">
    <div>
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Configure your business profile, AI language, voice preference, and theme
      </p>
    </div>

    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
      <label className="block space-y-1.5">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Business Name</span>
        <input
          type="text"
          value={settings.businessName}
          onChange={(e) => onUpdateSettings({ ...settings, businessName: e.target.value })}
          placeholder="Leave blank to use dataset / file name"
          className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
        />
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Default AI Language
          </span>
          <select
            value={settings.language}
            onChange={(e) =>
              onUpdateSettings({ ...settings, language: e.target.value as LanguagePreference })
            }
            className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
          >
            <option value="hinglish">Hinglish</option>
            <option value="hindi">Hindi (Devanagari)</option>
            <option value="english">English</option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Voice Input Language
          </span>
          <select
            value={settings.voiceLang}
            onChange={(e) =>
              onUpdateSettings({ ...settings, voiceLang: e.target.value as 'hi-IN' | 'en-IN' })
            }
            className="w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
          >
            <option value="hi-IN">Hindi / Hinglish (hi-IN)</option>
            <option value="en-IN">Indian English (en-IN)</option>
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
        <div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white">Color Theme</div>
          <div className="text-xs text-slate-500">Switch between clean light and deep navy dark mode</div>
        </div>
        <button
          type="button"
          onClick={() =>
            onUpdateSettings({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })
          }
          className="px-4 py-2 text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
        >
          Current: {settings.theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onResetToDemo}
          className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
        >
          Reload Live Demo Data
        </button>
        <button
          type="button"
          onClick={onClearAllData}
          className="px-4 py-2 text-xs font-semibold text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900 rounded-lg cursor-pointer"
        >
          Clear Uploaded Datasets
        </button>
      </div>
    </div>
  </div>
);
