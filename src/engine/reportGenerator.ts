import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { ComputedBusinessAnalytics, ReportType } from '../types/business';
import { formatINR, formatPercent } from '../utils/formatters';

export interface ReportPreviewData {
  type: ReportType;
  title: string;
  subtitle: string;
  summaryBullets: string[];
  headers: string[];
  rows: Array<Array<string | number>>;
}

export function buildReportData(
  type: ReportType,
  analytics: ComputedBusinessAnalytics
): ReportPreviewData {
  const demoTag = analytics.isDemo ? ' [DEMO DATA]' : '';

  switch (type) {
    case 'daily_sales':
      return {
        type,
        title: `Daily Sales Report${demoTag}`,
        subtitle: `${analytics.businessName} · ${analytics.dateRange.start ?? 'N/A'} to ${analytics.dateRange.end ?? 'N/A'}`,
        summaryBullets: [
          `Total Revenue: ${formatINR(analytics.kpis.totalRevenue)} across ${analytics.dailyTrend.length} active day(s).`,
          `Total Transactions: ${analytics.kpis.totalTransactions} (${analytics.kpis.totalSalesCount} units sold).`,
        ],
        headers: ['Date', 'Orders', 'Revenue (INR)', 'Gross Profit (INR)'],
        rows: analytics.dailyTrend.map((d) => [
          d.date,
          d.orders,
          d.revenue,
          d.profit !== null ? d.profit : 'N/A',
        ]),
      };

    case 'monthly_business':
      return {
        type,
        title: `Monthly Business Report${demoTag}`,
        subtitle: `${analytics.businessName} · Month-over-Month Performance`,
        summaryBullets: [
          `Latest MoM Revenue Change: ${formatPercent(analytics.kpis.revenueGrowthMoMPct)}.`,
          `Best Product: ${analytics.kpis.bestPerformingProduct?.product ?? 'N/A'}.`,
        ],
        headers: ['Month', 'Revenue (INR)', 'Purchase Cost (INR)', 'Expenses (INR)', 'Gross Profit (INR)', 'Net Profit (INR)'],
        rows: analytics.monthlyComparison.map((m) => [
          m.month,
          m.revenue,
          m.purchaseCost,
          m.expenses,
          m.grossProfit ?? 'N/A',
          m.netProfit ?? 'N/A',
        ]),
      };

    case 'profit_loss':
      return {
        type,
        title: `Profit & Loss Report${demoTag}`,
        subtitle: `${analytics.businessName} · Product & Margin Breakdown`,
        summaryBullets: [
          `Total Revenue: ${formatINR(analytics.kpis.totalRevenue)} | Gross Profit: ${formatINR(analytics.kpis.grossProfit)} (${formatPercent(analytics.kpis.grossMarginPct)}).`,
          `Total Expenses: ${formatINR(analytics.kpis.totalExpenses)} | Net Profit: ${formatINR(analytics.kpis.netProfit)}.`,
        ],
        headers: ['Product', 'Category', 'Units Sold', 'Revenue (INR)', 'Cost (INR)', 'Profit (INR)', 'Margin %'],
        rows: analytics.productPerformance.map((p) => [
          p.product,
          p.category,
          p.unitsSold,
          p.revenue,
          p.cost ?? 'N/A',
          p.profit ?? 'N/A',
          p.marginPct !== null ? `${p.marginPct.toFixed(1)}%` : 'N/A',
        ]),
      };

    case 'inventory':
      return {
        type,
        title: `Inventory Intelligence Report${demoTag}`,
        subtitle: `${analytics.businessName} · Stock Levels & Reorder Status`,
        summaryBullets: [
          `Tracked SKUs: ${analytics.inventoryItems.length}.`,
          `Low/Out of Stock: ${analytics.inventoryItems.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock').length} | Slow Moving: ${analytics.inventoryItems.filter((i) => i.status === 'Slow Moving').length}.`,
        ],
        headers: ['Product', 'Category', 'Stock Qty', 'Reorder Level', 'Units Sold', 'Stock Value (INR)', 'Status'],
        rows: analytics.inventoryItems.map((i) => [
          i.product,
          i.category,
          i.stockQty,
          i.reorderLevel,
          i.unitsSold,
          i.stockValue ?? 'N/A',
          i.status,
        ]),
      };

    case 'customer_outstanding':
      return {
        type,
        title: `Customer Outstanding Report${demoTag}`,
        subtitle: `${analytics.businessName} · Receivables & Udhaar Aging`,
        summaryBullets: [
          `Total Outstanding Receivables: ${formatINR(analytics.kpis.outstandingPayments)}.`,
          `Top Customer: ${analytics.kpis.topCustomer?.customer ?? 'N/A'} (${formatINR(analytics.kpis.topCustomer?.totalSpent)}).`,
        ],
        headers: ['Customer', 'Orders', 'Total Billed (INR)', 'Paid (INR)', 'Pending Due (INR)', 'Max Overdue Days', 'Status'],
        rows: analytics.customers.map((c) => [
          c.customer,
          c.orders,
          c.totalSpent,
          c.totalPaid,
          c.outstandingDue,
          c.overdueDaysMax,
          c.status,
        ]),
      };

    case 'expense':
      return {
        type,
        title: `Expense Analysis Report${demoTag}`,
        subtitle: `${analytics.businessName} · Operating Cost Breakdown`,
        summaryBullets: [
          `Total Operating Expenses: ${formatINR(analytics.kpis.totalExpenses)}.`,
          `Top Expense Category: ${analytics.expenseDistribution[0]?.category ?? 'N/A'} (${formatINR(analytics.expenseDistribution[0]?.amount)}).`,
        ],
        headers: ['Date', 'Category', 'Description', 'Amount (INR)'],
        rows: analytics.expenseRows.map((e) => [
          e.date ?? 'N/A',
          e.category,
          e.description,
          e.amount,
        ]),
      };

    case 'business_health':
      return {
        type,
        title: `Business Health Report${demoTag}`,
        subtitle: `${analytics.businessName} · Score: ${analytics.healthScore.overallScore ?? 'Insufficient Data'}/100 (${analytics.healthScore.gradeLabel})`,
        summaryBullets: [
          `Overall Score: ${analytics.healthScore.overallScore !== null ? `${analytics.healthScore.overallScore}/100` : 'Insufficient Data'} (Confidence: ${analytics.healthScore.confidence}).`,
          `Detected Smart Alerts: ${analytics.alerts.length} (${analytics.alerts.filter((a) => a.severity === 'critical').length} critical).`,
        ],
        headers: ['Dimension', 'Score (/100)', 'Data Available', 'Assessment'],
        rows: analytics.healthScore.subScores.map((s) => [
          s.label,
          s.score !== null ? s.score : 'N/A',
          s.available ? (s.isEstimate ? 'Partial' : 'Yes') : 'Missing',
          s.summary,
        ]),
      };
  }
}

export function downloadExcelReport(report: ReportPreviewData) {
  const wb = XLSX.utils.book_new();
  const sheetData = [
    [report.title],
    [report.subtitle],
    [],
    ...report.summaryBullets.map((b) => [b]),
    [],
    report.headers,
    ...report.rows,
  ];
  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  const filename = `${report.type}_business_lens_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, filename);
}

export function downloadPdfReport(report: ReportPreviewData) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(report.title, 40, 48);

  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  doc.text(report.subtitle, 40, 66);

  let yPos = 88;
  doc.setFontSize(10);
  doc.setTextColor(30, 41, 59);
  for (const bullet of report.summaryBullets) {
    const lines = doc.splitTextToSize(`• ${bullet}`, 510);
    doc.text(lines, 40, yPos);
    yPos += lines.length * 14 + 4;
  }

  autoTable(doc, {
    startY: yPos + 8,
    head: [report.headers],
    body: report.rows.map((r) => r.map((c) => String(c))),
    styles: { fontSize: 8.5, cellPadding: 5 },
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const filename = `${report.type}_business_lens_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
}
