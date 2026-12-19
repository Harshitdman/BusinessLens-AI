import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Copy, Search } from 'lucide-react';
import { ComputedBusinessAnalytics } from '../types/business';
import { formatINR, formatNumber, formatPercent } from '../utils/formatters';
import { CustomChartTooltip } from './ChartTooltip';

const CHART_COLORS = ['#059669', '#0f172a', '#d97706', '#2563eb', '#475569', '#0d9488'];

export const SalesIntelligenceView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => {
  const [search, setSearch] = useState('');
  const filteredProducts = analytics.productPerformance.filter(
    (p) =>
      p.product.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Sales Intelligence
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Product performance, category mix, and daily revenue trends
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Category-wise Sales
          </h2>
          <div className="h-64">
            {analytics.categorySales.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.categorySales} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.18} />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <YAxis type="category" dataKey="category" width={100} tick={{ fontSize: 11 }} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar dataKey="revenue" name="Revenue" fill="#059669" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No category sales available.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Top Products by Revenue
          </h2>
          <div className="h-64">
            {analytics.productPerformance.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.productPerformance.slice(0, 6)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.18} />
                  <XAxis dataKey="product" tick={{ fontSize: 10 }} tickFormatter={(v) => String(v).slice(0, 12)} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Bar dataKey="revenue" name="Revenue" fill="#0f172a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">
                No product data mapped.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Product Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Product Performance ({filteredProducts.length})
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or category..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Product</th>
                <th className="px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold text-right">Units Sold</th>
                <th className="px-4 py-2.5 font-semibold text-right">Avg Rate</th>
                <th className="px-4 py-2.5 font-semibold text-right">Revenue</th>
                <th className="px-4 py-2.5 font-semibold text-right">Profit</th>
                <th className="px-4 py-2.5 font-semibold text-right">Margin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredProducts.map((p) => (
                <tr key={p.product} className="hover:bg-slate-50 dark:hover:bg-slate-950/40">
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{p.product}</td>
                  <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{p.category}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatNumber(p.unitsSold)}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatINR(p.avgSellingPrice)}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums font-medium">{formatINR(p.revenue)}</td>
                  <td
                    className={`px-4 py-2.5 text-right font-mono tabular-nums ${
                      p.profit !== null && p.profit < 0 ? 'text-red-600 dark:text-red-400 font-semibold' : ''
                    }`}
                  >
                    {formatINR(p.profit)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatPercent(p.marginPct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const ProfitLossView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({ analytics }) => {
  const { kpis, availability } = analytics;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Profit &amp; Loss Analysis
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Deterministic revenue, COGS, operating expenses, and product margins
        </p>
      </div>

      {(!availability.hasPurchaseCosts || !availability.hasExpenses) && (
        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-xs text-amber-900 dark:text-amber-200 space-y-1">
          <div className="font-semibold">Partial Profit Data</div>
          {!availability.hasPurchaseCosts && <p>Purchase Price column is missing — Gross Profit cannot be computed.</p>}
          {!availability.hasExpenses && <p>Operating Expense sheet/column is missing — Net Profit is withheld rather than estimated.</p>}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Revenue</div>
          <div className="font-mono text-xl font-semibold tabular-nums mt-1">{formatINR(kpis.totalRevenue)}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500">Purchase Cost (COGS)</div>
          <div className="font-mono text-xl font-semibold tabular-nums mt-1">{formatINR(kpis.totalPurchaseCost)}</div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500">Gross Profit ({formatPercent(kpis.grossMarginPct)})</div>
          <div className="font-mono text-xl font-semibold tabular-nums mt-1 text-emerald-600 dark:text-emerald-400">
            {formatINR(kpis.grossProfit)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-500">Net Profit (After Expenses)</div>
          <div
            className={`font-mono text-xl font-semibold tabular-nums mt-1 ${
              kpis.netProfit !== null && kpis.netProfit < 0 ? 'text-red-600 dark:text-red-400' : ''
            }`}
          >
            {formatINR(kpis.netProfit)}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          Monthly Profit Trend
        </h2>
        <div className="h-72">
          {analytics.monthlyComparison.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.monthlyComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.18} />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip content={<CustomChartTooltip />} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#0f172a" strokeWidth={2} />
                <Line type="monotone" dataKey="grossProfit" name="Gross Profit" stroke="#059669" strokeWidth={2} />
                {availability.hasExpenses && (
                  <Line type="monotone" dataKey="netProfit" name="Net Profit" stroke="#d97706" strokeWidth={2} />
                )}
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-slate-500">
              Dated transactions required for monthly profit trend.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const InventoryIntelligenceView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => {
  const [filter, setFilter] = useState<'all' | 'Low Stock' | 'Slow Moving' | 'Healthy'>('all');

  if (!analytics.availability.hasInventory) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
        <h1 className="font-display text-xl font-bold">Inventory Intelligence Unavailable</h1>
        <p className="text-sm text-slate-500">
          Upload an inventory sheet or map a Stock Quantity column to track low-stock and slow-moving SKUs.
        </p>
      </div>
    );
  }

  const items = analytics.inventoryItems.filter((i) =>
    filter === 'all' ? true : filter === 'Low Stock' ? i.status === 'Low Stock' || i.status === 'Out of Stock' : i.status === filter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Inventory Intelligence
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Stock readiness, low-stock reorder alerts, and slow-moving capital
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg self-start">
          {(['all', 'Low Stock', 'Slow Moving', 'Healthy'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {tab === 'all' ? 'All SKUs' : tab}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <h2 className="font-display text-base font-semibold mb-3">Stock vs. Units Sold Overview</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={analytics.inventoryItems}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.18} />
              <XAxis dataKey="product" tick={{ fontSize: 10 }} tickFormatter={(v) => String(v).slice(0, 12)} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="stockQty" name="Current Stock" fill="#0f172a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="unitsSold" name="Units Sold" fill="#059669" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Product</th>
                <th className="px-4 py-2.5 font-semibold">Supplier</th>
                <th className="px-4 py-2.5 font-semibold text-right">Stock Qty</th>
                <th className="px-4 py-2.5 font-semibold text-right">Reorder At</th>
                <th className="px-4 py-2.5 font-semibold text-right">Units Sold</th>
                <th className="px-4 py-2.5 font-semibold text-right">Stock Value</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.product}>
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{item.product}</td>
                  <td className="px-4 py-2.5 text-slate-500">{item.supplier}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">{item.stockQty}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">{item.reorderLevel}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">{item.unitsSold}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatINR(item.stockValue)}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`font-semibold ${
                        item.status === 'Out of Stock' || item.status === 'Low Stock'
                          ? 'text-red-600 dark:text-red-400'
                          : item.status === 'Slow Moving'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const CustomerIntelligenceView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => (
  <div className="space-y-6">
    <div>
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Customer Intelligence
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Top buyers, repeat order count, and revenue concentration
      </p>
    </div>

    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
      <h2 className="font-display text-base font-semibold mb-3">Revenue by Customer</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.customers.slice(0, 8)}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.18} />
            <XAxis dataKey="customer" tick={{ fontSize: 10 }} tickFormatter={(v) => String(v).slice(0, 14)} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
            <Tooltip content={<CustomChartTooltip />} />
            <Bar dataKey="totalPaid" name="Paid" stackId="a" fill="#059669" />
            <Bar dataKey="outstandingDue" name="Pending Udhaar" stackId="a" fill="#d97706" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Customer</th>
              <th className="px-4 py-2.5 font-semibold text-right">Orders</th>
              <th className="px-4 py-2.5 font-semibold text-right">Total Billed</th>
              <th className="px-4 py-2.5 font-semibold text-right">Paid</th>
              <th className="px-4 py-2.5 font-semibold text-right">Pending Due</th>
              <th className="px-4 py-2.5 font-semibold">Last Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {analytics.customers.map((c) => (
              <tr key={c.customer}>
                <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{c.customer}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{c.orders}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatINR(c.totalSpent)}</td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatINR(c.totalPaid)}
                </td>
                <td className="px-4 py-2.5 text-right font-mono tabular-nums">{formatINR(c.outstandingDue)}</td>
                <td className="px-4 py-2.5 font-mono text-slate-500">{c.lastOrderDate ?? 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export const PaymentTrackerView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => {
  const [copiedCustomer, setCopiedCustomer] = useState<string | null>(null);
  const dueCustomers = analytics.customers.filter((c) => c.outstandingDue > 0);

  const copyReminder = (customer: string, amount: number) => {
    const msg = `Namaste ${customer} ji, ${analytics.businessName.replace(' (DEMO DATA)', '')} se friendly reminder: aapka ${formatINR(amount)} ka pending bill due hai. Kripya jald settle karne ka kasht karein. Dhanyavaad!`;
    void navigator.clipboard.writeText(msg);
    setCopiedCustomer(customer);
    setTimeout(() => setCopiedCustomer(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Payment Tracker (Receivables &amp; Udhaar)
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Total Pending Receivables: <span className="font-mono font-semibold text-slate-900 dark:text-white">{formatINR(analytics.kpis.outstandingPayments)}</span>
        </p>
      </div>

      {!analytics.availability.hasPayments ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500">
          Map Payment Status or Due Amount columns in Upload Business Data to track overdue customer balances.
        </div>
      ) : dueCustomers.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-emerald-600">
          All billed customer payments are settled. Zero overdue balances!
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Customer</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Total Billed</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Paid</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Pending Due</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Overdue Days</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {dueCustomers.map((c) => (
                  <tr key={c.customer}>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{c.customer}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{formatINR(c.totalSpent)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{formatINR(c.totalPaid)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                      {formatINR(c.outstandingDue)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{c.overdueDaysMax} days</td>
                    <td className="px-4 py-3 font-semibold text-amber-600 dark:text-amber-400">{c.status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => copyReminder(c.customer, c.outstandingDue)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-200 dark:border-slate-700 rounded hover:border-emerald-600 cursor-pointer"
                      >
                        {copiedCustomer === c.customer ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Reminder</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export const ExpenseAnalysisView: React.FC<{ analytics: ComputedBusinessAnalytics }> = ({
  analytics,
}) => {
  if (!analytics.availability.hasExpenses) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
        <h1 className="font-display text-xl font-bold">Expense Data Not Uploaded</h1>
        <p className="text-sm text-slate-500">
          Upload an expense CSV/Excel sheet (or map Expense Category &amp; Expense Amount) to analyze overheads and Net Profit.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Expense Analysis
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Total Operating Expenses: <span className="font-mono font-semibold text-slate-900 dark:text-white">{formatINR(analytics.kpis.totalExpenses)}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h2 className="font-display text-base font-semibold mb-3">Expense Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.expenseDistribution}
                  dataKey="amount"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {analytics.expenseDistribution.map((entry, idx) => (
                    <Cell key={entry.category} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">Category Share</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {analytics.expenseDistribution.map((item, idx) => (
              <div key={item.category} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                  />
                  <span className="font-medium text-slate-900 dark:text-white">{item.category}</span>
                </div>
                <div className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {formatINR(item.amount)} ({item.sharePct.toFixed(1)}%)
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Date</th>
                <th className="px-4 py-2.5 font-semibold">Category</th>
                <th className="px-4 py-2.5 font-semibold">Description</th>
                <th className="px-4 py-2.5 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {analytics.expenseRows.map((e, i) => (
                <tr key={`${e.datasetId}-${e.rowIndex}-${i}`}>
                  <td className="px-4 py-2.5 font-mono text-slate-500">{e.date ?? 'N/A'}</td>
                  <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-white">{e.category}</td>
                  <td className="px-4 py-2.5 text-slate-600 dark:text-slate-300">{e.description}</td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums font-medium">{formatINR(e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
