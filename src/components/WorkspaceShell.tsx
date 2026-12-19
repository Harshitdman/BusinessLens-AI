import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  FileSpreadsheet,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Lightbulb,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Settings,
  Sun,
  TrendingUp,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { NavSectionId } from '../types/business';

interface WorkspaceShellProps {
  activeSection: NavSectionId;
  onSelectSection: (id: NavSectionId) => void;
  businessName: string;
  isDemo: boolean;
  datasetCount: number;
  alertCount: number;
  healthScore: number | null;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onExploreDemo: () => void;
  onBackToLanding: () => void;
  children: React.ReactNode;
}

const NAV_GROUPS: Array<{
  heading: string;
  items: Array<{ id: NavSectionId; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    heading: 'Workspace',
    items: [
      { id: 'overview', label: 'Overview Dashboard', icon: LayoutDashboard },
      { id: 'upload', label: 'Upload Business Data', icon: Upload },
      { id: 'analyst', label: 'Ask Your AI Analyst', icon: MessageSquare },
    ],
  },
  {
    heading: 'Intelligence',
    items: [
      { id: 'sales', label: 'Sales Intelligence', icon: TrendingUp },
      { id: 'pnl', label: 'Profit & Loss Analysis', icon: IndianRupee },
      { id: 'inventory', label: 'Inventory Intelligence', icon: Package },
      { id: 'customers', label: 'Customer Intelligence', icon: Users },
      { id: 'payments', label: 'Payment Tracker', icon: Clock },
      { id: 'expenses', label: 'Expense Analysis', icon: BarChart3 },
    ],
  },
  {
    heading: 'Diagnostics & Strategy',
    items: [
      { id: 'alerts', label: 'Smart Alerts', icon: AlertTriangle },
      { id: 'advisor', label: 'AI Business Advisor', icon: Lightbulb },
      { id: 'health', label: 'Business Health Score', icon: Activity },
    ],
  },
  {
    heading: 'Outputs & System',
    items: [
      { id: 'reports', label: 'Reports & Insights', icon: FileText },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  },
];

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  activeSection,
  onSelectSection,
  businessName,
  isDemo,
  datasetCount,
  alertCount,
  healthScore,
  theme,
  onToggleTheme,
  onExploreDemo,
  onBackToLanding,
  children,
}) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const currentNav = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeSection);

  const renderNavItems = () => (
    <div className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.heading} className="space-y-1">
          <div className="px-3 text-xs font-medium text-slate-400 dark:text-slate-500">
            {group.heading}
          </div>
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-emerald-600 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'alerts' && alertCount > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      active ? 'text-emerald-200' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {alertCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onBackToLanding}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white cursor-pointer"
          >
            Business Lens AI
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavItems()}</div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400">Business Health</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {healthScore !== null ? `${healthScore}/100` : 'N/A'}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  healthScore === null
                    ? 'bg-slate-400'
                    : healthScore >= 75
                      ? 'bg-emerald-600'
                      : healthScore >= 55
                        ? 'bg-amber-500'
                        : 'bg-red-600'
                }`}
                style={{ width: `${healthScore ?? 0}%` }}
              />
            </div>
          </div>
          <div className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
            {businessName}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
            <span>{datasetCount} active dataset(s)</span>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 flex flex-col h-full z-10">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <span className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Business Lens AI
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Close navigation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">{renderNavItems()}</div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[260px] flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="hidden sm:inline text-slate-400 dark:text-slate-500">Workspace</span>
                <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
                <span className="font-semibold text-slate-900 dark:text-white truncate">
                  {currentNav?.label ?? 'Overview'}
                </span>
                {isDemo && (
                  <>
                    <span className="text-slate-300 dark:text-slate-700">·</span>
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 whitespace-nowrap">
                      DEMO DATA
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {!isDemo && (
                <button
                  type="button"
                  onClick={onExploreDemo}
                  className="hidden sm:inline-flex px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 whitespace-nowrap cursor-pointer"
                >
                  Load Demo Data
                </button>
              )}
              <button
                type="button"
                onClick={() => onSelectSection('upload')}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Upload Data
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="p-2 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 cursor-pointer"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
