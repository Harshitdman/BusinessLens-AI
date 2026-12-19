import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  MessageSquare,
  Upload,
} from 'lucide-react';
import { ComputedBusinessAnalytics, NavSectionId } from '../types/business';
import { formatINR, formatNumber, formatPercent } from '../utils/formatters';
import { CustomChartTooltip } from './ChartTooltip';

interface OverviewDashboardProps {
  analytics: ComputedBusinessAnalytics;
  onNavigate: (section: NavSectionId) => void;
  onQuickAsk: (question: string) => void;
}

const CAT_COLORS = ['#059669', '#0f172a', '#d97706', '#2563eb', '#0d9488', '#475569'];

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  analytics,
  onNavigate,
  onQuickAsk,
}) => {
  const [quickPrompt, setQuickPrompt] = useState('');
  const [trendMetric, setTrendMetric] = useState<'revenue' | 'profit' | 'orders'>('revenue');
  const { kpis, availability } = analytics;

  if (analytics.datasetCount === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          No business dataset loaded yet
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          Upload an Excel (.xlsx, .xls) or CSV file from your billing software, or explore our Indian retail demo dataset to see live analytics.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('upload')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Business Data</span>
          </button>
        </div>
      </div>
    );
  }

  const kpiCards: Array<{
    label: string;
    value: string;
    note: string;
    trend?: 'up' | 'down' | 'neutral';
    target: NavSectionId;
  }> = [
    {
      label: 'Total Revenue',
      value: formatINR(kpis.totalRevenue),
      note:
        kpis.revenueGrowthMoMPct !== null
          ? `${kpis.revenueGrowthMoMPct >= 0 ? '+' : ''}${kpis.revenueGrowthMoMPct.toFixed(1)}% vs prior month`
          : `${kpis.totalTransactions} transactions`,
      trend:
        kpis.revenueGrowthMoMPct !== null
          ? kpis.revenueGrowthMoMPct >= 0
            ? 'up'
            : 'down'
          : 'neutral',
      target: 'sales',
    },
    {
      label: 'Sales Volume',
      value: `${formatNumber(kpis.totalSalesCount)} units`,
      note: `${kpis.totalTransactions} invoices processed`,
      trend: 'neutral',
      target: 'sales',
    },
    {
      label: 'Purchase Cost',
      value: formatINR(kpis.totalPurchaseCost),
      note: availability.hasPurchaseCosts ? 'Total landed COGS' : 'Needs Purchase Price',
      trend: 'neutral',
      target: 'pnl',
    },
    {
      label: 'Gross Profit',
      value: formatINR(kpis.grossProfit),
      note:
        kpis.grossMarginPct !== null
          ? `${formatPercent(kpis.grossMarginPct)} gross margin`
          : 'Needs Purchase Price',
      trend: kpis.grossProfit !== null ? (kpis.grossProfit >= 0 ? 'up' : 'down') : 'neutral',
      target: 'pnl',
    },
    {
      label: 'Operating Expenses',
      value: formatINR(kpis.totalExpenses),
      note: availability.hasExpenses
        ? `${analytics.expenseRows.length} recorded overheads`
        : 'No expense sheet uploaded',
      trend: 'neutral',
      target: 'expenses',
    },
    {
      label: 'Net Profit',
      value: formatINR(kpis.netProfit),
      note:
        kpis.netProfit !== null
          ? 'Gross Profit minus Expenses'
          : 'Requires Costs & Expenses',
      trend: kpis.netProfit !== null ? (kpis.netProfit >= 0 ? 'up' : 'down') : 'neutral',
      target: 'pnl',
    },
    {
      label: 'Pending Udhaar',
      value: formatINR(kpis.outstandingPayments),
      note: availability.hasPayments
        ? `${analytics.customers.filter((c) => c.outstandingDue > 0).length} customers with balance`
        : 'No payment status column',
      trend:
        kpis.outstandingPayments !== null && kpis.outstandingPayments > 0 ? 'down' : 'neutral',
      target: 'payments',
    },
    {
      label: 'Business Health',
      value:
        analytics.healthScore.overallScore !== null
          ? `${analytics.healthScore.overallScore} / 100`
          : 'Insufficient',
      note: `${analytics.healthScore.gradeLabel} · ${analytics.healthScore.confidence}`,
      trend:
        analytics.healthScore.overallScore !== null
          ? analytics.healthScore.overallScore >= 70
            ? 'up'
            : 'down'
          : 'neutral',
      target: 'health',
    },
  ];

  const maxProductRev = analytics.productPerformance[0]?.revenue || 1;

  return (
    <div className="space-y-6">
      {/* Executive Navy Command Header */}
      <div className="relative overflow-hidden rounded-2xl bg-slate-900 dark:bg-slate-900 border border-slate-800 p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-emerald-400">
                {analytics.isDemo ? 'DEMO WORKSPACE' : 'LIVE BUSINESS DATA'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                {analytics.dateRange.start ?? 'Undated'} → {analytics.dateRange.end ?? 'Undated'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{analytics.totalRows} rows</span>
            </div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-white">
              {analytics.businessName}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Ask any question in Hindi, Hinglish, or English—or inspect deterministic revenue, margins, stock alerts, and receivables below.
            </p>
          </div>

          <div className="w-full lg:w-[460px] space-y-2.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (quickPrompt.trim()) onQuickAsk(quickPrompt.trim());
              }}
              className="flex items-center gap-2 bg-slate-950/80 border border-slate-700 rounded-xl p-1.5"
            >
              <input
                type="text"
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                placeholder="Ask: Is month profit kitna hua? / Kis par udhaar hai?"
                className="flex-1 px-3 py-2 text-sm bg-transparent text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ask AI</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Try:</span>
              {['Mere business mein kya problem hai?', 'Sabse profitable product?'].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onQuickAsk(q)}
                  className="text-slate-200 hover:text-emerald-400 underline underline-offset-4 transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 8-Card Interactive KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={() => onNavigate(card.target)}
            className="group text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl p-4.5 transition-all cursor-pointer flex flex-col justify-between space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              {card.trend === 'up' && (
                <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {card.trend === 'down' && (
                <ArrowDownRight className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
            </div>

            <div className="font-mono text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {card.value}
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400 truncate">{card.note}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </div>
          </button>
        ))}
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Daily Business Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between daily revenue, gross profit, and invoice volume
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
              {(
                [
                  { id: 'revenue', label: 'Revenue' },
                  { id: 'profit', label: 'Profit', disabled: !availability.hasPurchaseCosts },
                  { id: 'orders', label: 'Orders' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  disabled={'disabled' in tab && tab.disabled}
                  onClick={() => setTrendMetric(tab.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-40 ${
                    trendMetric === tab.id
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            {analytics.dailyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.dailyTrend}>
                  <defs>
                    <linearGradient id="emeraldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.14} vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => String(v).slice(5)}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) =>
                      trendMetric === 'orders' ? `${v}` : `₹${Math.round(v / 1000)}k`
                    }
                  />
                  <Tooltip
                    content={
                      <CustomChartTooltip valueType={trendMetric === 'orders' ? 'number' : 'inr'} />
                    }
                  />
                  <Area
                    type="monotone"
                    dataKey={trendMetric}
                    name={
                      trendMetric === 'revenue'
                        ? 'Revenue'
                        : trendMetric === 'profit'
                          ? 'Gross Profit'
                          : 'Orders'
                    }
                    stroke="#059669"
                    fill="url(#emeraldFill)"
                    strokeWidth={2.25}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                Date column required for daily trend chart.
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Monthly Revenue vs. Expenses
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Month-over-month financial comparison
            </p>
          </div>
          <div className="h-64 w-full">
            {analytics.monthlyComparison.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.monthlyComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#64748b" opacity={0.14} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar dataKey="revenue" name="Revenue" fill="#0f172a" radius={[5, 5, 0, 0]} />
                  {availability.hasExpenses && (
                    <Bar dataKey="expenses" name="Expenses" fill="#d97706" radius={[5, 5, 0, 0]} />
                  )}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                Dated rows required for monthly comparison.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Row: Top Products Leaderboard + Category Share */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Top Products by Revenue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Revenue contribution and profit margin per SKU
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('sales')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              View all SKUs
            </button>
          </div>

          <div className="space-y-3">
            {analytics.productPerformance.slice(0, 5).map((p) => {
              const widthPct = Math.max(8, Math.round((p.revenue / maxProductRev) * 100));
              return (
                <div key={p.product} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="font-medium text-slate-900 dark:text-white truncate">
                      {p.product}
                      <span className="text-slate-400 dark:text-slate-500 font-normal ml-2">
                        · {p.unitsSold} units
                      </span>
                    </div>
                    <div className="font-mono tabular-nums text-slate-700 dark:text-slate-200 shrink-0">
                      {formatINR(p.revenue)}
                      {p.marginPct !== null && (
                        <span
                          className={`ml-2 ${
                            p.marginPct < 5
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          ({p.marginPct.toFixed(1)}%)
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Category Revenue Mix
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Share by product category</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('customers')}
              className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Top Buyer: {kpis.topCustomer?.customer.split(' ')[0] ?? 'N/A'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-44">
              {analytics.categorySales.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.categorySales}
                      dataKey="revenue"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={68}
                      paddingAngle={3}
                    >
                      {analytics.categorySales.map((cat, idx) => (
                        <Cell key={cat.category} fill={CAT_COLORS[idx % CAT_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomChartTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No category data
                </div>
              )}
            </div>

            <div className="space-y-2">
              {analytics.categorySales.slice(0, 5).map((c, idx) => (
                <div key={c.category} className="flex items-center justify-between gap-2 text-xs">
                  <span className="flex items-center gap-2 truncate text-slate-700 dark:text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: CAT_COLORS[idx % CAT_COLORS.length] }}
                    />
                    <span className="truncate">{c.category}</span>
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
                    {c.sharePct.toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Priority Smart Alerts Feed */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Priority Smart Alerts ({analytics.alerts.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically detected anomalies and action items across your business
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('alerts')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <span>View all alerts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {analytics.alerts.length > 0 ? (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {analytics.alerts.slice(0, 4).map((alert) => (
              <div
                key={alert.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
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
                    <span aria-hidden="true">·</span>
                    <span>{alert.title}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{alert.whatHappened}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('alerts')}
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-emerald-600 whitespace-nowrap self-start sm:self-center cursor-pointer"
                >
                  Inspect action
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No anomalies detected in the currently loaded dataset.
          </p>
        )}
      </div>
    </div>
  );
};
