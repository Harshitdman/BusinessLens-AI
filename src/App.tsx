import { useEffect, useMemo, useState } from 'react';
import { createDemoDatasets } from './data/demoDataset';
import { computeBusinessAnalytics } from './engine/analyticsEngine';
import {
  AppSettings,
  ColumnMapping,
  DatasetRole,
  NavSectionId,
  UploadedDataset,
} from './types/business';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { OverviewDashboard } from './components/OverviewDashboard';
import { UploadDataView } from './components/UploadDataView';
import { AiAnalystView } from './components/AiAnalystView';
import {
  CustomerIntelligenceView,
  ExpenseAnalysisView,
  InventoryIntelligenceView,
  PaymentTrackerView,
  ProfitLossView,
  SalesIntelligenceView,
} from './components/IntelligenceViews';
import {
  AdvisorView,
  BusinessHealthView,
  ReportsView,
  SettingsView,
  SmartAlertsView,
} from './components/DiagnosticsAndOutputViews';

const SETTINGS_STORAGE_KEY = 'vyaparlens_settings_v1';
const DATASETS_STORAGE_KEY = 'vyaparlens_datasets_v1';

const DEFAULT_SETTINGS: AppSettings = {
  businessName: '',
  theme: 'light',
  language: 'hinglish',
  voiceLang: 'hi-IN',
};

export default function App() {
  const [viewMode, setViewMode] = useState<'landing' | 'workspace'>('landing');
  const [activeSection, setActiveSection] = useState<NavSectionId>('overview');
  const [pendingAiQuestion, setPendingAiQuestion] = useState<string | null>(null);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SETTINGS;
  });

  const [datasets, setDatasets] = useState<UploadedDataset[]>(() => {
    try {
      const saved = localStorage.getItem(DATASETS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return createDemoDatasets();
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      const nonDemo = datasets.filter((d) => !d.isDemo);
      if (nonDemo.length > 0) {
        localStorage.setItem(DATASETS_STORAGE_KEY, JSON.stringify(nonDemo));
      } else {
        localStorage.removeItem(DATASETS_STORAGE_KEY);
      }
    } catch {
      // ignore quota errors on large spreadsheets
    }
  }, [datasets]);

  const analytics = useMemo(
    () => computeBusinessAnalytics(datasets, settings.businessName),
    [datasets, settings.businessName]
  );

  const handleExploreDemo = (initialQuestion?: string) => {
    setDatasets(createDemoDatasets());
    setViewMode('workspace');
    if (initialQuestion) {
      setPendingAiQuestion(initialQuestion);
      setActiveSection('analyst');
    } else {
      setActiveSection('overview');
    }
  };

  const handleStartUpload = () => {
    setViewMode('workspace');
    setActiveSection('upload');
  };

  const handleAddDataset = (newDs: UploadedDataset) => {
    setDatasets((prev) => {
      // Replace demo datasets automatically when the user uploads real business files
      const realOnly = prev.filter((d) => !d.isDemo);
      return [...realOnly, newDs];
    });
  };

  const handleUpdateMapping = (
    datasetId: string,
    mapping: ColumnMapping,
    role: DatasetRole
  ) => {
    setDatasets((prev) =>
      prev.map((d) => (d.id === datasetId ? { ...d, mapping, role } : d))
    );
  };

  const handleRemoveDataset = (datasetId: string) => {
    setDatasets((prev) => prev.filter((d) => d.id !== datasetId));
  };

  const handleQuickAsk = (question: string) => {
    setPendingAiQuestion(question);
    setActiveSection('analyst');
  };

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onExploreDemo={handleExploreDemo}
        onStartUpload={handleStartUpload}
        theme={settings.theme}
        onToggleTheme={() =>
          setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
        }
      />
    );
  }

  return (
    <WorkspaceShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      businessName={analytics.businessName}
      isDemo={analytics.isDemo}
      datasetCount={datasets.length}
      alertCount={analytics.alerts.length}
      healthScore={analytics.healthScore.overallScore}
      theme={settings.theme}
      onToggleTheme={() =>
        setSettings((s) => ({ ...s, theme: s.theme === 'dark' ? 'light' : 'dark' }))
      }
      onExploreDemo={() => handleExploreDemo()}
      onBackToLanding={() => setViewMode('landing')}
    >
      {activeSection === 'overview' && (
        <OverviewDashboard
          analytics={analytics}
          onNavigate={setActiveSection}
          onQuickAsk={handleQuickAsk}
        />
      )}

      {activeSection === 'upload' && (
        <UploadDataView
          datasets={datasets}
          analytics={analytics}
          onAddDataset={handleAddDataset}
          onUpdateMapping={handleUpdateMapping}
          onRemoveDataset={handleRemoveDataset}
          onLoadDemo={() => setDatasets(createDemoDatasets())}
        />
      )}

      {activeSection === 'analyst' && (
        <AiAnalystView
          analytics={analytics}
          language={settings.language}
          onChangeLanguage={(lang) => setSettings((s) => ({ ...s, language: lang }))}
          voiceLang={settings.voiceLang}
          initialQuestion={pendingAiQuestion}
          onConsumeInitialQuestion={() => setPendingAiQuestion(null)}
        />
      )}

      {activeSection === 'sales' && <SalesIntelligenceView analytics={analytics} />}
      {activeSection === 'pnl' && <ProfitLossView analytics={analytics} />}
      {activeSection === 'inventory' && <InventoryIntelligenceView analytics={analytics} />}
      {activeSection === 'customers' && <CustomerIntelligenceView analytics={analytics} />}
      {activeSection === 'payments' && <PaymentTrackerView analytics={analytics} />}
      {activeSection === 'expenses' && <ExpenseAnalysisView analytics={analytics} />}
      {activeSection === 'alerts' && <SmartAlertsView analytics={analytics} />}

      {activeSection === 'advisor' && (
        <AdvisorView analytics={analytics} language={settings.language} />
      )}

      {activeSection === 'health' && <BusinessHealthView analytics={analytics} />}
      {activeSection === 'reports' && <ReportsView analytics={analytics} />}

      {activeSection === 'settings' && (
        <SettingsView
          settings={settings}
          onUpdateSettings={setSettings}
          onResetToDemo={() => setDatasets(createDemoDatasets())}
          onClearAllData={() => setDatasets([])}
        />
      )}
    </WorkspaceShell>
  );
}
