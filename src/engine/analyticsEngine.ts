import {
  AdvisorRecommendation,
  BusinessHealthResult,
  CategorySalesPoint,
  ComputedBusinessAnalytics,
  CustomerSummary,
  DailyTrendPoint,
  ExpenseCategoryPoint,
  HealthSubScore,
  MonthlyComparisonPoint,
  NormalizedExpenseRow,
  NormalizedInventoryItem,
  NormalizedSaleRow,
  ProductPerformance,
  SmartAlert,
  UploadedDataset,
} from '../types/business';
import {
  daysBetween,
  formatINR,
  formatPercent,
  parseIsoDate,
  parseNumeric,
  sanitizeText,
} from '../utils/formatters';

function median(values: number[]): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeBusinessAnalytics(
  datasets: UploadedDataset[],
  businessNameOverride?: string
): ComputedBusinessAnalytics {
  const isDemo = datasets.length > 0 && datasets.every((d) => d.isDemo);
  const businessName =
    businessNameOverride?.trim() ||
    (isDemo ? 'Shree Ganesh Kirana & Wholesale Mart' : datasets[0]?.name.replace(/\.(xlsx|xls|csv)$/i, '') || 'Your Business');

  const salesRows: NormalizedSaleRow[] = [];
  const expenseRows: NormalizedExpenseRow[] = [];
  const explicitInventory = new Map<
    string,
    {
      product: string;
      category: string;
      supplier: string;
      stockQty: number;
      reorderLevel: number;
      unitCost: number | null;
      sellingPrice: number | null;
    }
  >();

  let hasAnyDates = false;
  let hasAnyProducts = false;
  let hasAnyPurchaseCosts = false;
  let hasAnyCustomers = false;
  let hasAnyPayments = false;
  let hasAnyExplicitExpenses = false;
  let hasAnyExplicitInventory = false;

  const dataEntryErrors: Array<{ dataset: string; row: number; reason: string }> = [];

  for (const ds of datasets) {
    const m = ds.mapping;

    ds.rows.forEach((raw, idx) => {
      const rowNum = idx + 2; // 1-indexed + header

      // Expense-only or expense columns in combined sheets
      if (m.expenseAmount && (ds.role === 'expenses' || !m.revenue)) {
        const expAmt = parseNumeric(raw[m.expenseAmount]);
        const expCat = m.expenseCategory ? sanitizeText(raw[m.expenseCategory], 'General Expense') : 'General Expense';
        const expDate = m.date ? parseIsoDate(raw[m.date]) : null;
        if (expAmt !== null) {
          if (expAmt < 0) {
            dataEntryErrors.push({ dataset: ds.name, row: rowNum, reason: `Negative expense amount (${expAmt})` });
          } else {
            hasAnyExplicitExpenses = true;
            if (expDate) hasAnyDates = true;
            expenseRows.push({
              datasetId: ds.id,
              rowIndex: rowNum,
              date: expDate,
              monthKey: expDate ? expDate.slice(0, 7) : null,
              category: expCat,
              description: sanitizeText(raw['Description'] ?? raw['Notes'] ?? expCat, expCat),
              amount: expAmt,
            });
          }
        }
        return;
      }

      // Inventory-only sheets (or rows that have stockQty without sales revenue)
      if (m.stockQty && (ds.role === 'inventory' || (!m.revenue && !m.quantity))) {
        const prod = m.product ? sanitizeText(raw[m.product]) : '';
        const stock = parseNumeric(raw[m.stockQty]);
        if (prod && stock !== null) {
          hasAnyExplicitInventory = true;
          hasAnyProducts = true;
          const reorder = m.reorderLevel ? parseNumeric(raw[m.reorderLevel]) ?? 10 : 10;
          const unitCost = m.purchasePrice ? parseNumeric(raw[m.purchasePrice]) : null;
          const sp = m.sellingPrice ? parseNumeric(raw[m.sellingPrice]) : null;
          if (unitCost !== null) hasAnyPurchaseCosts = true;
          explicitInventory.set(prod.toLowerCase(), {
            product: prod,
            category: m.category ? sanitizeText(raw[m.category], 'Uncategorized') : 'Uncategorized',
            supplier: m.supplier ? sanitizeText(raw[m.supplier], 'Unassigned') : 'Unassigned',
            stockQty: Math.max(0, stock),
            reorderLevel: Math.max(1, reorder),
            unitCost,
            sellingPrice: sp,
          });
        }
        return;
      }

      // Sales / combined rows
      const rawDate = m.date ? raw[m.date] : null;
      const date = m.date ? parseIsoDate(rawDate) : null;
      if (m.date && rawDate && !date) {
        dataEntryErrors.push({ dataset: ds.name, row: rowNum, reason: `Unreadable date "${String(rawDate)}"` });
      }
      if (date) hasAnyDates = true;

      const product = m.product ? sanitizeText(raw[m.product], 'Unspecified Item') : 'General Sale';
      if (m.product && product !== 'Unspecified Item') hasAnyProducts = true;

      const category = m.category ? sanitizeText(raw[m.category], 'General') : 'General';
      const qtyRaw = m.quantity ? parseNumeric(raw[m.quantity]) : 1;
      const qty = qtyRaw ?? 1;
      if (qtyRaw !== null && qtyRaw <= 0) {
        dataEntryErrors.push({ dataset: ds.name, row: rowNum, reason: `Non-positive quantity (${qtyRaw}) for ${product}` });
      }

      const purchasePrice = m.purchasePrice ? parseNumeric(raw[m.purchasePrice]) : null;
      if (purchasePrice !== null) hasAnyPurchaseCosts = true;

      const sellingPrice = m.sellingPrice ? parseNumeric(raw[m.sellingPrice]) : null;
      let revenue = m.revenue ? parseNumeric(raw[m.revenue]) : null;

      if (revenue === null && sellingPrice !== null) {
        revenue = sellingPrice * qty;
      }
      if (revenue === null) {
        // Check if this row is actually an expense row in a combined ledger
        if (m.expenseAmount) {
          const expAmt = parseNumeric(raw[m.expenseAmount]);
          if (expAmt !== null && expAmt > 0) {
            hasAnyExplicitExpenses = true;
            expenseRows.push({
              datasetId: ds.id,
              rowIndex: rowNum,
              date,
              monthKey: date ? date.slice(0, 7) : null,
              category: m.expenseCategory ? sanitizeText(raw[m.expenseCategory], 'General Expense') : 'General Expense',
              description: sanitizeText(raw['Description'] ?? 'Expense', 'Expense'),
              amount: expAmt,
            });
          }
        }
        return;
      }

      if (revenue < 0) {
        dataEntryErrors.push({ dataset: ds.name, row: rowNum, reason: `Negative sale amount (${revenue}) for ${product}` });
      }

      const cost = purchasePrice !== null ? purchasePrice * qty : null;
      const profit = cost !== null ? revenue - cost : null;

      const customer = m.customer ? sanitizeText(raw[m.customer], 'Walk-in Customer') : 'Walk-in Customer';
      if (m.customer) hasAnyCustomers = true;

      const supplier = m.supplier ? sanitizeText(raw[m.supplier], 'Unassigned') : 'Unassigned';

      const statusRaw = m.paymentStatus ? sanitizeText(raw[m.paymentStatus]).toLowerCase() : '';
      let paidAmount = m.paidAmount ? parseNumeric(raw[m.paidAmount]) : null;
      let dueAmount = m.dueAmount ? parseNumeric(raw[m.dueAmount]) : null;

      if (m.paymentStatus || m.paidAmount || m.dueAmount) {
        hasAnyPayments = true;
      }

      let paymentStatus: NormalizedSaleRow['paymentStatus'] = 'Unknown';
      if (statusRaw.includes('pend') || statusRaw.includes('unpaid') || statusRaw.includes('due')) {
        paymentStatus = 'Pending';
        if (dueAmount === null) dueAmount = Math.max(0, revenue - (paidAmount ?? 0));
        if (paidAmount === null) paidAmount = Math.max(0, revenue - dueAmount);
      } else if (statusRaw.includes('part')) {
        paymentStatus = 'Partial';
        if (dueAmount === null) dueAmount = Math.max(0, revenue - (paidAmount ?? 0));
        if (paidAmount === null) paidAmount = Math.max(0, revenue - dueAmount);
      } else if (statusRaw.includes('paid') || statusRaw.includes('clear')) {
        paymentStatus = 'Paid';
        if (paidAmount === null) paidAmount = revenue;
        if (dueAmount === null) dueAmount = 0;
      } else if (dueAmount !== null && dueAmount > 0) {
        paymentStatus = paidAmount && paidAmount > 0 ? 'Partial' : 'Pending';
        if (paidAmount === null) paidAmount = Math.max(0, revenue - dueAmount);
      } else {
        paidAmount = paidAmount ?? revenue;
        dueAmount = dueAmount ?? 0;
      }

      const dueDate = m.dueDate ? parseIsoDate(raw[m.dueDate]) : null;

      // Inline stock column on sales sheet if no dedicated inventory sheet
      if (m.stockQty && !explicitInventory.has(product.toLowerCase())) {
        const stock = parseNumeric(raw[m.stockQty]);
        if (stock !== null) {
          hasAnyExplicitInventory = true;
          explicitInventory.set(product.toLowerCase(), {
            product,
            category,
            supplier,
            stockQty: Math.max(0, stock),
            reorderLevel: m.reorderLevel ? parseNumeric(raw[m.reorderLevel]) ?? 10 : 10,
            unitCost: purchasePrice,
            sellingPrice,
          });
        }
      }

      // Inline expense column on combined sheet
      if (m.expenseAmount && ds.role === 'combined') {
        const expAmt = parseNumeric(raw[m.expenseAmount]);
        if (expAmt !== null && expAmt > 0) {
          hasAnyExplicitExpenses = true;
          expenseRows.push({
            datasetId: ds.id,
            rowIndex: rowNum,
            date,
            monthKey: date ? date.slice(0, 7) : null,
            category: m.expenseCategory ? sanitizeText(raw[m.expenseCategory], 'Operating Expense') : 'Operating Expense',
            description: product,
            amount: expAmt,
          });
        }
      }

      salesRows.push({
        datasetId: ds.id,
        rowIndex: rowNum,
        date,
        monthKey: date ? date.slice(0, 7) : null,
        invoiceNo: m.invoiceNo ? sanitizeText(raw[m.invoiceNo], `ROW-${rowNum}`) : `ROW-${rowNum}`,
        product,
        category,
        quantity: qty,
        purchasePrice,
        sellingPrice: sellingPrice ?? (qty > 0 ? revenue / qty : null),
        revenue,
        cost,
        profit,
        customer,
        supplier,
        paymentStatus,
        paidAmount: paidAmount ?? revenue,
        dueAmount: dueAmount ?? 0,
        dueDate,
      });
    });
  }

  // Date range
  const allDates = [
    ...salesRows.map((r) => r.date).filter((d): d is string => Boolean(d)),
    ...expenseRows.map((r) => r.date).filter((d): d is string => Boolean(d)),
  ].sort();
  const minDate = allDates[0] ?? null;
  const maxDate = allDates[allDates.length - 1] ?? null;
  const referenceDate = maxDate ?? new Date().toISOString().slice(0, 10);

  // Totals
  const totalRevenue = salesRows.reduce((acc, r) => acc + r.revenue, 0);
  const totalSalesCount = salesRows.reduce((acc, r) => acc + r.quantity, 0);
  const rowsWithCost = salesRows.filter((r) => r.cost !== null);
  const totalPurchaseCost = hasAnyPurchaseCosts && rowsWithCost.length > 0
    ? rowsWithCost.reduce((acc, r) => acc + (r.cost ?? 0), 0)
    : null;
  const grossProfit = totalPurchaseCost !== null ? totalRevenue - totalPurchaseCost : null;
  const grossMarginPct = grossProfit !== null && totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : null;
  const totalExpenses = hasAnyExplicitExpenses
    ? expenseRows.reduce((acc, r) => acc + r.amount, 0)
    : null;
  const netProfit =
    grossProfit !== null && totalExpenses !== null ? grossProfit - totalExpenses : null;
  const outstandingPayments = hasAnyPayments
    ? salesRows.reduce((acc, r) => acc + r.dueAmount, 0)
    : null;

  // Daily trend
  const dailyMap = new Map<string, { revenue: number; profit: number; hasProfit: boolean; orders: number }>();
  for (const row of salesRows) {
    if (!row.date) continue;
    const prev = dailyMap.get(row.date) ?? { revenue: 0, profit: 0, hasProfit: false, orders: 0 };
    prev.revenue += row.revenue;
    prev.orders += 1;
    if (row.profit !== null) {
      prev.profit += row.profit;
      prev.hasProfit = true;
    }
    dailyMap.set(row.date, prev);
  }
  const dailyTrend: DailyTrendPoint[] = Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, val]) => ({
      date,
      revenue: Math.round(val.revenue),
      profit: val.hasProfit ? Math.round(val.profit) : null,
      orders: val.orders,
    }));

  // Monthly comparison
  const monthMap = new Map<string, { revenue: number; purchaseCost: number; hasCost: boolean; expenses: number }>();
  for (const row of salesRows) {
    if (!row.monthKey) continue;
    const prev = monthMap.get(row.monthKey) ?? { revenue: 0, purchaseCost: 0, hasCost: false, expenses: 0 };
    prev.revenue += row.revenue;
    if (row.cost !== null) {
      prev.purchaseCost += row.cost;
      prev.hasCost = true;
    }
    monthMap.set(row.monthKey, prev);
  }
  for (const exp of expenseRows) {
    if (!exp.monthKey) continue;
    const prev = monthMap.get(exp.monthKey) ?? { revenue: 0, purchaseCost: 0, hasCost: false, expenses: 0 };
    prev.expenses += exp.amount;
    monthMap.set(exp.monthKey, prev);
  }
  const monthlyComparison: MonthlyComparisonPoint[] = Array.from(monthMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, v]) => {
      const gp = v.hasCost ? Math.round(v.revenue - v.purchaseCost) : null;
      const np = gp !== null && hasAnyExplicitExpenses ? Math.round(gp - v.expenses) : null;
      return {
        month,
        revenue: Math.round(v.revenue),
        purchaseCost: Math.round(v.purchaseCost),
        expenses: Math.round(v.expenses),
        grossProfit: gp,
        netProfit: np,
      };
    });

  let revenueGrowthMoMPct: number | null = null;
  if (monthlyComparison.length >= 2) {
    const prevM = monthlyComparison[monthlyComparison.length - 2].revenue;
    const currM = monthlyComparison[monthlyComparison.length - 1].revenue;
    if (prevM > 0) {
      revenueGrowthMoMPct = ((currM - prevM) / prevM) * 100;
    }
  }

  // Product performance
  const prodMap = new Map<
    string,
    { product: string; category: string; units: number; revenue: number; cost: number; hasCost: boolean }
  >();
  for (const row of salesRows) {
    const key = row.product.toLowerCase();
    const prev = prodMap.get(key) ?? {
      product: row.product,
      category: row.category,
      units: 0,
      revenue: 0,
      cost: 0,
      hasCost: false,
    };
    prev.units += row.quantity;
    prev.revenue += row.revenue;
    if (row.cost !== null) {
      prev.cost += row.cost;
      prev.hasCost = true;
    }
    prodMap.set(key, prev);
  }
  const productPerformance: ProductPerformance[] = Array.from(prodMap.values())
    .map((p) => {
      const profit = p.hasCost ? p.revenue - p.cost : null;
      const marginPct = profit !== null && p.revenue > 0 ? (profit / p.revenue) * 100 : null;
      return {
        product: p.product,
        category: p.category,
        unitsSold: p.units,
        revenue: Math.round(p.revenue),
        cost: p.hasCost ? Math.round(p.cost) : null,
        profit: profit !== null ? Math.round(profit) : null,
        marginPct,
        avgSellingPrice: p.units > 0 ? p.revenue / p.units : 0,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  const bestPerformingProduct = productPerformance[0] ?? null;
  const productsWithProfit = productPerformance.filter((p) => p.profit !== null);
  const lowestMarginProduct =
    productsWithProfit.length > 0
      ? [...productsWithProfit].sort((a, b) => (a.marginPct ?? 999) - (b.marginPct ?? 999))[0]
      : null;

  // Category sales
  const catMap = new Map<string, { revenue: number; profit: number; hasProfit: boolean; units: number }>();
  for (const row of salesRows) {
    const prev = catMap.get(row.category) ?? { revenue: 0, profit: 0, hasProfit: false, units: 0 };
    prev.revenue += row.revenue;
    prev.units += row.quantity;
    if (row.profit !== null) {
      prev.profit += row.profit;
      prev.hasProfit = true;
    }
    catMap.set(row.category, prev);
  }
  const categorySales: CategorySalesPoint[] = Array.from(catMap.entries())
    .map(([category, v]) => ({
      category,
      revenue: Math.round(v.revenue),
      profit: v.hasProfit ? Math.round(v.profit) : null,
      units: v.units,
      sharePct: totalRevenue > 0 ? (v.revenue / totalRevenue) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // Expense distribution
  const expCatMap = new Map<string, number>();
  for (const exp of expenseRows) {
    expCatMap.set(exp.category, (expCatMap.get(exp.category) ?? 0) + exp.amount);
  }
  const expenseTotalVal = totalExpenses ?? 0;
  const expenseDistribution: ExpenseCategoryPoint[] = Array.from(expCatMap.entries())
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      sharePct: expenseTotalVal > 0 ? (amount / expenseTotalVal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  // Inventory items
  const inventoryItems: NormalizedInventoryItem[] = Array.from(explicitInventory.values())
    .map((inv) => {
      const perf = prodMap.get(inv.product.toLowerCase());
      const unitsSold = perf?.units ?? 0;
      let status: NormalizedInventoryItem['status'] = 'Healthy';
      if (inv.stockQty <= 0) status = 'Out of Stock';
      else if (inv.stockQty <= inv.reorderLevel) status = 'Low Stock';
      else if (inv.stockQty >= 25 && unitsSold <= 3) status = 'Slow Moving';

      return {
        product: inv.product,
        category: inv.category,
        supplier: inv.supplier,
        stockQty: inv.stockQty,
        reorderLevel: inv.reorderLevel,
        unitCost: inv.unitCost,
        sellingPrice: inv.sellingPrice,
        unitsSold,
        stockValue: inv.unitCost !== null ? Math.round(inv.stockQty * inv.unitCost) : null,
        status,
      };
    })
    .sort((a, b) => a.stockQty - b.stockQty);

  // Customers & Payments
  const custMap = new Map<
    string,
    { orders: number; totalSpent: number; totalPaid: number; due: number; maxOverdue: number; lastDate: string | null }
  >();
  for (const row of salesRows) {
    const prev = custMap.get(row.customer) ?? {
      orders: 0,
      totalSpent: 0,
      totalPaid: 0,
      due: 0,
      maxOverdue: 0,
      lastDate: null,
    };
    prev.orders += 1;
    prev.totalSpent += row.revenue;
    prev.totalPaid += row.paidAmount;
    prev.due += row.dueAmount;
    if (row.dueAmount > 0) {
      const basisDate = row.dueDate ?? row.date;
      if (basisDate) {
        const overdue = Math.max(0, daysBetween(basisDate, referenceDate));
        prev.maxOverdue = Math.max(prev.maxOverdue, overdue);
      }
    }
    if (row.date && (!prev.lastDate || row.date > prev.lastDate)) {
      prev.lastDate = row.date;
    }
    custMap.set(row.customer, prev);
  }
  const customers: CustomerSummary[] = Array.from(custMap.entries())
    .map(([customer, v]) => ({
      customer,
      orders: v.orders,
      totalSpent: Math.round(v.totalSpent),
      totalPaid: Math.round(v.totalPaid),
      outstandingDue: Math.round(v.due),
      overdueDaysMax: v.maxOverdue,
      lastOrderDate: v.lastDate,
      status: (v.due <= 0 ? 'Clear' : v.maxOverdue > 7 ? 'Overdue' : 'Due') as CustomerSummary['status'],
    }))
    .sort((a, b) => b.totalSpent - a.totalSpent);

  const topCustomer = customers.find((c) => !c.customer.toLowerCase().includes('walk-in')) ?? customers[0] ?? null;

  // Missing notes
  const missingNotes: string[] = [];
  if (salesRows.length === 0) missingNotes.push('No sales transaction records detected.');
  if (!hasAnyPurchaseCosts) missingNotes.push('Purchase Price / Cost column missing — Gross Profit and margins cannot be calculated.');
  if (!hasAnyExplicitExpenses) missingNotes.push('Expense dataset or column missing — Net Profit is unavailable.');
  if (!hasAnyExplicitInventory) missingNotes.push('Stock Quantity column missing — Inventory alerts unavailable.');
  if (!hasAnyPayments) missingNotes.push('Payment Status / Due Amount columns missing — Receivables tracking unavailable.');

  const availability = {
    hasSales: salesRows.length > 0,
    hasDates: hasAnyDates,
    hasProducts: hasAnyProducts,
    hasPurchaseCosts: hasAnyPurchaseCosts,
    hasExpenses: hasAnyExplicitExpenses,
    hasInventory: hasAnyExplicitInventory,
    hasCustomers: hasAnyCustomers,
    hasPayments: hasAnyPayments,
    missingNotes,
  };

  // ==========================================================
  // SMART ANOMALY DETECTION ENGINE
  // ==========================================================
  const alerts: SmartAlert[] = [];

  // 1. Duplicate transactions
  const seenKeys = new Map<string, NormalizedSaleRow>();
  for (const row of salesRows) {
    const key = `${row.invoiceNo}|${row.date ?? ''}|${row.product}|${Math.round(row.revenue)}`;
    const existing = seenKeys.get(key);
    if (existing) {
      alerts.push({
        id: `alert-dup-${row.rowIndex}`,
        severity: 'critical',
        type: 'duplicate_transaction',
        title: `Duplicate Invoice Detected (${row.invoiceNo})`,
        whatHappened: `Invoice ${row.invoiceNo} for ${row.product} (${formatINR(row.revenue)}) appears twice on ${row.date ?? 'unknown date'} for ${row.customer}.`,
        whyImportant: 'Duplicate billing entries artificially inflate total revenue, skew profit calculations, and can cause customer disputes or wrong GST filing.',
        supportingData: `Rows #${existing.rowIndex} and #${row.rowIndex} share identical invoice number, product, customer, and amount (${formatINR(row.revenue)}).`,
        nextAction: `Verify billing register for ${row.invoiceNo} and remove the duplicate entry from your master sheet.`,
      });
    } else {
      seenKeys.set(key, row);
    }
  }

  // 2. Negative profit margins (product-level and batch-level)
  const negMarginProducts = productPerformance.filter((p) => p.profit !== null && p.profit < 0);
  const negProductNames = new Set(negMarginProducts.map((p) => p.product));
  for (const p of negMarginProducts) {
    alerts.push({
      id: `alert-negmargin-${p.product}`,
      severity: 'critical',
      type: 'negative_margin',
      title: `Loss-Making Product: ${p.product}`,
      whatHappened: `${p.product} generated ${formatINR(p.revenue)} in sales against ${formatINR(p.cost)} in purchase cost, causing a net product loss of ${formatINR(Math.abs(p.profit ?? 0))}.`,
      whyImportant: 'Selling below landing purchase cost drains working capital on every unit sold.',
      supportingData: `${p.unitsSold} units sold at avg ${formatINR(p.avgSellingPrice)} vs higher purchase price (${formatPercent(p.marginPct)} margin).`,
      nextAction: `Raise selling price of ${p.product} immediately or renegotiate supplier rate before restocking.`,
    });
  }

  // Also catch individual invoices sold below cost even if earlier batches had profit
  const negBatchProducts = new Map<string, { count: number; totalLoss: number; lastDate: string | null }>();
  for (const row of salesRows) {
    if (row.profit !== null && row.profit < 0 && !negProductNames.has(row.product)) {
      const prev = negBatchProducts.get(row.product) ?? { count: 0, totalLoss: 0, lastDate: row.date };
      prev.count += 1;
      prev.totalLoss += Math.abs(row.profit);
      if (row.date && (!prev.lastDate || row.date > prev.lastDate)) prev.lastDate = row.date;
      negBatchProducts.set(row.product, prev);
    }
  }
  for (const [prod, info] of negBatchProducts.entries()) {
    alerts.push({
      id: `alert-negbatch-${prod}`,
      severity: 'critical',
      type: 'negative_margin',
      title: `Below-Cost Sales Detected: ${prod}`,
      whatHappened: `${info.count} recent batch(es) of ${prod} were sold below purchase cost, losing ${formatINR(info.totalLoss)}.`,
      whyImportant: 'Recent supplier cost increases were not passed on to selling rates, silently eroding profit.',
      supportingData: `${info.count} loss-making invoice(s) up to ${info.lastDate ?? 'recent date'} totaling -${formatINR(info.totalLoss)}.`,
      nextAction: `Update ${prod} billing rate immediately to stay above current purchase price.`,
    });
  }

  // 3. Unusual selling price outliers
  const priceByProd = new Map<string, number[]>();
  for (const row of salesRows) {
    if (row.sellingPrice !== null && row.sellingPrice > 0) {
      const list = priceByProd.get(row.product) ?? [];
      list.push(row.sellingPrice);
      priceByProd.set(row.product, list);
    }
  }
  for (const [prod, prices] of priceByProd.entries()) {
    if (prices.length < 3) continue;
    const med = median(prices);
    if (med <= 0) continue;
    const outlier = prices.find((p) => p > med * 1.65 || p < med * 0.55);
    if (outlier !== undefined) {
      alerts.push({
        id: `alert-price-${prod}`,
        severity: 'warning',
        type: 'unusual_price',
        title: `Unusual Selling Price for ${prod}`,
        whatHappened: `${prod} was billed at ${formatINR(outlier)}, sharply differing from its typical rate of ${formatINR(med)}.`,
        whyImportant: 'Unintended manual price overrides erode margins or lead to customer billing errors.',
        supportingData: `Observed rate ${formatINR(outlier)} vs median selling price ${formatINR(med)} across ${prices.length} transactions.`,
        nextAction: 'Audit the invoice where this price occurred and lock standard rate cards in billing.',
      });
    }
  }

  // 4. Unexpected expense increases
  if (hasAnyExplicitExpenses && monthlyComparison.length >= 2) {
    const expByCatMonth = new Map<string, Map<string, number>>();
    for (const e of expenseRows) {
      if (!e.monthKey) continue;
      const mMap = expByCatMonth.get(e.category) ?? new Map<string, number>();
      mMap.set(e.monthKey, (mMap.get(e.monthKey) ?? 0) + e.amount);
      expByCatMonth.set(e.category, mMap);
    }
    const sortedMonths = monthlyComparison.map((m) => m.month).sort();
    const prevMonth = sortedMonths[sortedMonths.length - 2];
    const currMonth = sortedMonths[sortedMonths.length - 1];

    for (const [cat, mMap] of expByCatMonth.entries()) {
      const prevAmt = mMap.get(prevMonth) ?? 0;
      const currAmt = mMap.get(currMonth) ?? 0;
      if (prevAmt > 0 && currAmt > prevAmt * 1.3) {
        const pctJump = ((currAmt - prevAmt) / prevAmt) * 100;
        alerts.push({
          id: `alert-expspike-${cat}`,
          severity: 'warning',
          type: 'expense_spike',
          title: `${cat} Expense Spiked +${pctJump.toFixed(0)}%`,
          whatHappened: `${cat} rose from ${formatINR(prevAmt)} in ${prevMonth} to ${formatINR(currAmt)} in ${currMonth}.`,
          whyImportant: 'Sudden overhead spikes eat directly into monthly net profit even when top-line sales grow.',
          supportingData: `+${formatINR(currAmt - prevAmt)} month-over-month increase in ${cat}.`,
          nextAction: `Inspect ${currMonth} bills under ${cat} to fix wastage, equipment faults, or ad-hoc charges.`,
        });
      }
    }
  }

  // 5. Low stock & 6. Slow-moving inventory
  for (const item of inventoryItems) {
    if (item.status === 'Out of Stock' || item.status === 'Low Stock') {
      alerts.push({
        id: `alert-lowstock-${item.product}`,
        severity: item.status === 'Out of Stock' ? 'critical' : 'warning',
        type: 'low_stock',
        title: `${item.status}: ${item.product}`,
        whatHappened: `Only ${item.stockQty} units of ${item.product} remain in stock (reorder threshold: ${item.reorderLevel} units).`,
        whyImportant: `High-velocity item (${item.unitsSold} units sold) risks stockout, losing daily customer footfall to competitors.`,
        supportingData: `Current stock ${item.stockQty} vs ${item.unitsSold} units sold; supplier: ${item.supplier}.`,
        nextAction: `Place a purchase order with ${item.supplier} for at least ${Math.max(item.reorderLevel * 2, 20)} units today.`,
      });
    } else if (item.status === 'Slow Moving') {
      alerts.push({
        id: `alert-slow-${item.product}`,
        severity: 'info',
        type: 'slow_moving',
        title: `Slow-Moving Stock: ${item.product}`,
        whatHappened: `${item.stockQty} units of ${item.product} are sitting in inventory while only ${item.unitsSold} units sold.`,
        whyImportant: `Dead/slow stock locks up ${item.stockValue ? formatINR(item.stockValue) : 'working capital'} and risks expiry.`,
        supportingData: `Stock-to-sales ratio is ${(item.stockQty / Math.max(1, item.unitsSold)).toFixed(1)}x with ${item.stockQty} units idle.`,
        nextAction: `Run a bundle discount or festive combo offer to clear ${item.product} before fresh stock.`,
      });
    }
  }

  // 7. Overdue customer payments
  const overdueCusts = customers.filter((c) => c.outstandingDue > 0 && c.overdueDaysMax >= 15);
  for (const cust of overdueCusts) {
    alerts.push({
      id: `alert-overdue-${cust.customer}`,
      severity: cust.overdueDaysMax >= 25 ? 'critical' : 'warning',
      type: 'overdue_payment',
      title: `Overdue Payment: ${cust.customer}`,
      whatHappened: `${cust.customer} has ${formatINR(cust.outstandingDue)} pending, overdue by up to ${cust.overdueDaysMax} days.`,
      whyImportant: 'Delayed udhaar recovery restricts cash flow needed to pay suppliers on time.',
      supportingData: `Total billed ${formatINR(cust.totalSpent)}, paid ${formatINR(cust.totalPaid)}, overdue ${formatINR(cust.outstandingDue)}.`,
      nextAction: `Send a polite payment reminder to ${cust.customer} and pause fresh credit until partial settlement.`,
    });
  }

  // 8. Unusual daily sales drops
  if (dailyTrend.length >= 6) {
    const revValues = dailyTrend.map((d) => d.revenue);
    const medDaily = median(revValues);
    for (const day of dailyTrend) {
      if (medDaily > 0 && day.revenue < medDaily * 0.45) {
        alerts.push({
          id: `alert-drop-${day.date}`,
          severity: 'warning',
          type: 'sales_drop',
          title: `Sharp Daily Sales Drop on ${day.date}`,
          whatHappened: `Sales on ${day.date} fell to ${formatINR(day.revenue)}, which is ${(((medDaily - day.revenue) / medDaily) * 100).toFixed(0)}% below your typical day (${formatINR(medDaily)}).`,
          whyImportant: 'Sudden dips can indicate unrecorded cash bills, shop downtime, or missing POS sync.',
          supportingData: `${day.orders} order(s) totaling ${formatINR(day.revenue)} vs median daily sale ${formatINR(medDaily)}.`,
          nextAction: `Check whether bills for ${day.date} were missed during spreadsheet export.`,
        });
      }
    }
  }

  // 9. Potential data-entry mistakes
  if (dataEntryErrors.length > 0) {
    alerts.push({
      id: 'alert-data-errors',
      severity: 'warning',
      type: 'data_entry_error',
      title: `${dataEntryErrors.length} Potential Data-Entry Mistake(s)`,
      whatHappened: `Detected ${dataEntryErrors.length} row(s) with invalid dates, negative amounts, or non-positive quantities.`,
      whyImportant: 'Corrupted spreadsheet rows distort monthly totals and tax summaries.',
      supportingData: dataEntryErrors.slice(0, 3).map((e) => `${e.dataset} row ${e.row}: ${e.reason}`).join(' | '),
      nextAction: 'Review the flagged rows in Upload Business Data and correct them in the source sheet.',
    });
  }

  // ==========================================================
  // BUSINESS HEALTH SCORE (0–100) — STRICTLY HONEST ON MISSING DATA
  // ==========================================================
  const subScores: HealthSubScore[] = [];
  const drivers: BusinessHealthResult['drivers'] = [];
  const risks: string[] = [];
  const missingInformation: string[] = [...missingNotes];

  // Financial Health
  if (grossMarginPct !== null) {
    let finScore = 60;
    if (grossMarginPct >= 20) finScore += 20;
    else if (grossMarginPct >= 12) finScore += 10;
    else finScore -= 15;

    let isEstimate = false;
    if (netProfit !== null && totalRevenue > 0) {
      const netMargin = (netProfit / totalRevenue) * 100;
      if (netMargin >= 8) finScore += 15;
      else if (netMargin >= 2) finScore += 5;
      else finScore -= 20;
    } else {
      isEstimate = true;
    }

    const negCount = negMarginProducts.length;
    finScore -= Math.min(20, negCount * 8);
    finScore = Math.max(10, Math.min(98, Math.round(finScore)));

    subScores.push({
      key: 'financial',
      label: 'Financial Health',
      score: finScore,
      available: true,
      isEstimate,
      summary: `Gross margin is ${grossMarginPct.toFixed(1)}%${netProfit !== null ? ` and net profit is ${formatINR(netProfit)}` : ' (Net profit unverified — expense data missing)'}.`,
    });
    drivers.push({
      label: 'Gross Margin',
      impact: grossMarginPct >= 15 ? 'positive' : 'negative',
      detail: `${grossMarginPct.toFixed(1)}% gross margin across ${salesRows.length} sales entries`,
    });
    if (negCount > 0) {
      risks.push(`${negCount} SKU(s) currently selling at negative profit margin.`);
    }
  } else {
    subScores.push({
      key: 'financial',
      label: 'Financial Health',
      score: null,
      available: false,
      isEstimate: false,
      summary: 'Insufficient data — Purchase Price / Cost column required.',
    });
  }

  // Sales Health
  if (salesRows.length >= 3) {
    let salesScore = 68;
    if (revenueGrowthMoMPct !== null) {
      if (revenueGrowthMoMPct >= 10) salesScore += 18;
      else if (revenueGrowthMoMPct >= 0) salesScore += 8;
      else salesScore -= 12;
    }
    const dupCount = alerts.filter((a) => a.type === 'duplicate_transaction').length;
    salesScore -= Math.min(15, dupCount * 7);
    salesScore = Math.max(15, Math.min(98, Math.round(salesScore)));

    subScores.push({
      key: 'sales',
      label: 'Sales Health',
      score: salesScore,
      available: true,
      isEstimate: revenueGrowthMoMPct === null,
      summary: `Generated ${formatINR(totalRevenue)} across ${salesRows.length} orders${revenueGrowthMoMPct !== null ? ` (${revenueGrowthMoMPct >= 0 ? '+' : ''}${revenueGrowthMoMPct.toFixed(1)}% MoM)` : ''}.`,
    });
    if (revenueGrowthMoMPct !== null) {
      drivers.push({
        label: 'Monthly Sales Trend',
        impact: revenueGrowthMoMPct >= 0 ? 'positive' : 'negative',
        detail: `${revenueGrowthMoMPct >= 0 ? '+' : ''}${revenueGrowthMoMPct.toFixed(1)}% revenue change in latest month`,
      });
    }
  } else {
    subScores.push({
      key: 'sales',
      label: 'Sales Health',
      score: null,
      available: false,
      isEstimate: false,
      summary: 'Insufficient sales history (need at least 3 sales rows).',
    });
  }

  // Inventory Health
  if (inventoryItems.length > 0) {
    const lowCount = inventoryItems.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock').length;
    const slowCount = inventoryItems.filter((i) => i.status === 'Slow Moving').length;
    let invScore = 88 - lowCount * 12 - slowCount * 8;
    invScore = Math.max(20, Math.min(98, Math.round(invScore)));
    subScores.push({
      key: 'inventory',
      label: 'Inventory Health',
      score: invScore,
      available: true,
      isEstimate: false,
      summary: `${inventoryItems.length} tracked SKUs: ${lowCount} low/out of stock, ${slowCount} slow-moving.`,
    });
    if (lowCount > 0) {
      risks.push(`${lowCount} high-demand SKU(s) are below reorder level.`);
    }
    drivers.push({
      label: 'Stock Readiness',
      impact: lowCount === 0 ? 'positive' : 'negative',
      detail: `${inventoryItems.length - lowCount}/${inventoryItems.length} SKUs adequately stocked`,
    });
  } else {
    subScores.push({
      key: 'inventory',
      label: 'Inventory Health',
      score: null,
      available: false,
      isEstimate: false,
      summary: 'Insufficient data — Stock Quantity column or inventory sheet required.',
    });
  }

  // Payment Health
  if (hasAnyPayments && totalRevenue > 0) {
    const dueRatio = ((outstandingPayments ?? 0) / totalRevenue) * 100;
    let payScore = 92 - dueRatio * 1.4 - overdueCusts.length * 8;
    payScore = Math.max(15, Math.min(98, Math.round(payScore)));
    subScores.push({
      key: 'payment',
      label: 'Payment Health',
      score: payScore,
      available: true,
      isEstimate: false,
      summary: `${formatINR(outstandingPayments)} pending (${dueRatio.toFixed(1)}% of revenue); ${overdueCusts.length} overdue account(s).`,
    });
    if (overdueCusts.length > 0) {
      risks.push(`${formatINR(outstandingPayments)} locked in pending customer payments.`);
    }
    drivers.push({
      label: 'Receivables Collection',
      impact: dueRatio <= 15 ? 'positive' : 'negative',
      detail: `${(100 - dueRatio).toFixed(1)}% of total billed revenue collected`,
    });
  } else {
    subScores.push({
      key: 'payment',
      label: 'Payment Health',
      score: null,
      available: false,
      isEstimate: false,
      summary: 'Insufficient data — Payment Status / Due Amount columns required.',
    });
  }

  const availableScores = subScores.filter((s) => s.available && s.score !== null);
  let overallScore: number | null = null;
  let confidence: BusinessHealthResult['confidence'] = 'insufficient';
  let gradeLabel = 'Insufficient Data';

  if (availableScores.length >= 2) {
    overallScore = Math.round(
      availableScores.reduce((acc, s) => acc + (s.score ?? 0), 0) / availableScores.length
    );
    confidence = availableScores.length === 4 && !availableScores.some((s) => s.isEstimate) ? 'full' : 'partial';
    if (overallScore >= 80) gradeLabel = 'Strong & Resilient';
    else if (overallScore >= 65) gradeLabel = 'Healthy with Risks';
    else if (overallScore >= 45) gradeLabel = 'Needs Attention';
    else gradeLabel = 'High Risk';
  }

  // Baseline deterministic recommendations ("What Should I Do Next?")
  const baselineRecommendations: AdvisorRecommendation[] = [];

  if (negMarginProducts.length > 0) {
    const p = negMarginProducts[0];
    baselineRecommendations.push({
      id: 'rec-margin',
      priority: 'Critical',
      title: `Fix Negative Margin on ${p.product}`,
      rationale: `${p.product} is losing money on every batch (${formatINR(p.profit)} total loss).`,
      metricBasis: `${p.unitsSold} units sold at ${formatINR(p.avgSellingPrice)} avg below purchase cost`,
      nextStep: `Increase selling price above purchase cost or renegotiate with your supplier before next purchase.`,
    });
  }

  if (overdueCusts.length > 0) {
    const topOverdue = [...overdueCusts].sort((a, b) => b.outstandingDue - a.outstandingDue)[0];
    baselineRecommendations.push({
      id: 'rec-udhaar',
      priority: 'Critical',
      title: `Recover ${formatINR(outstandingPayments)} in Pending Udhaar`,
      rationale: `${overdueCusts.length} customer account(s) are overdue beyond 15 days, straining cash flow.`,
      metricBasis: `${topOverdue.customer} owes ${formatINR(topOverdue.outstandingDue)} (${topOverdue.overdueDaysMax} days overdue)`,
      nextStep: `Call ${topOverdue.customer} today for partial/full settlement and set a 15-day credit cap.`,
    });
  }

  const lowStockItems = inventoryItems.filter((i) => i.status === 'Low Stock' || i.status === 'Out of Stock');
  if (lowStockItems.length > 0) {
    baselineRecommendations.push({
      id: 'rec-reorder',
      priority: 'Important',
      title: `Urgently Reorder ${lowStockItems.length} Low-Stock SKU(s)`,
      rationale: `Fast-moving essentials like ${lowStockItems[0].product} are close to running out.`,
      metricBasis: `${lowStockItems[0].product}: ${lowStockItems[0].stockQty} units left vs ${lowStockItems[0].unitsSold} units sold`,
      nextStep: `Send restock PO to ${lowStockItems[0].supplier} today to avoid lost daily sales.`,
    });
  }

  const expSpikeAlert = alerts.find((a) => a.type === 'expense_spike');
  if (expSpikeAlert) {
    baselineRecommendations.push({
      id: 'rec-expense',
      priority: 'Important',
      title: `Control Overhead Expense Spikes`,
      rationale: expSpikeAlert.whatHappened,
      metricBasis: expSpikeAlert.supportingData,
      nextStep: expSpikeAlert.nextAction,
    });
  }

  if (bestPerformingProduct) {
    baselineRecommendations.push({
      id: 'rec-growth',
      priority: 'Growth Opportunity',
      title: `Double Down on ${bestPerformingProduct.product} & ${categorySales[0]?.category ?? 'Top Category'}`,
      rationale: `${bestPerformingProduct.product} is your #1 revenue driver (${formatINR(bestPerformingProduct.revenue)}).`,
      metricBasis: `${bestPerformingProduct.unitsSold} units sold${bestPerformingProduct.marginPct !== null ? ` at ${bestPerformingProduct.marginPct.toFixed(1)}% margin` : ''}`,
      nextStep: `Negotiate bulk volume rebates on ${bestPerformingProduct.product} and cross-sell it to top wholesale buyers.`,
    });
  }

  return {
    businessName,
    isDemo,
    datasetCount: datasets.length,
    totalRows: datasets.reduce((acc, d) => acc + d.rowCount, 0),
    dateRange: { start: minDate, end: maxDate },
    kpis: {
      totalRevenue: Math.round(totalRevenue),
      totalSalesCount: Math.round(totalSalesCount),
      totalPurchaseCost: totalPurchaseCost !== null ? Math.round(totalPurchaseCost) : null,
      grossProfit: grossProfit !== null ? Math.round(grossProfit) : null,
      grossMarginPct,
      totalExpenses: totalExpenses !== null ? Math.round(totalExpenses) : null,
      netProfit: netProfit !== null ? Math.round(netProfit) : null,
      outstandingPayments: outstandingPayments !== null ? Math.round(outstandingPayments) : null,
      totalTransactions: salesRows.length,
      bestPerformingProduct,
      lowestMarginProduct,
      topCustomer,
      revenueGrowthMoMPct,
    },
    availability,
    dailyTrend,
    monthlyComparison,
    productPerformance,
    categorySales,
    expenseDistribution,
    inventoryItems,
    customers,
    salesRows,
    expenseRows,
    alerts,
    healthScore: {
      overallScore,
      gradeLabel,
      confidence,
      subScores,
      drivers,
      risks,
      missingInformation,
    },
    baselineRecommendations,
  };
}

/**
 * Produces a compact, strictly grounded JSON summary of computed analytics
 * for the Gemini AI backend (never sends raw PII or huge unaggregated tables).
 */
export function buildGroundedAiSummary(analytics: ComputedBusinessAnalytics) {
  return {
    businessName: analytics.businessName,
    isDemoData: analytics.isDemo,
    dateRange: analytics.dateRange,
    dataAvailability: analytics.availability,
    kpis: {
      totalRevenueINR: analytics.kpis.totalRevenue,
      totalPurchaseCostINR: analytics.kpis.totalPurchaseCost,
      grossProfitINR: analytics.kpis.grossProfit,
      grossMarginPct: analytics.kpis.grossMarginPct !== null ? Number(analytics.kpis.grossMarginPct.toFixed(1)) : null,
      totalExpensesINR: analytics.kpis.totalExpenses,
      netProfitINR: analytics.kpis.netProfit,
      outstandingPaymentsINR: analytics.kpis.outstandingPayments,
      totalTransactions: analytics.kpis.totalTransactions,
      totalUnitsSold: analytics.kpis.totalSalesCount,
      revenueGrowthMoMPct:
        analytics.kpis.revenueGrowthMoMPct !== null ? Number(analytics.kpis.revenueGrowthMoMPct.toFixed(1)) : null,
      bestPerformingProduct: analytics.kpis.bestPerformingProduct
        ? {
            product: analytics.kpis.bestPerformingProduct.product,
            revenueINR: analytics.kpis.bestPerformingProduct.revenue,
            profitINR: analytics.kpis.bestPerformingProduct.profit,
            marginPct:
              analytics.kpis.bestPerformingProduct.marginPct !== null
                ? Number(analytics.kpis.bestPerformingProduct.marginPct.toFixed(1))
                : null,
          }
        : null,
      lowestMarginProduct: analytics.kpis.lowestMarginProduct
        ? {
            product: analytics.kpis.lowestMarginProduct.product,
            revenueINR: analytics.kpis.lowestMarginProduct.revenue,
            profitINR: analytics.kpis.lowestMarginProduct.profit,
            marginPct:
              analytics.kpis.lowestMarginProduct.marginPct !== null
                ? Number(analytics.kpis.lowestMarginProduct.marginPct.toFixed(1))
                : null,
          }
        : null,
      topCustomer: analytics.kpis.topCustomer
        ? {
            customer: analytics.kpis.topCustomer.customer,
            totalSpentINR: analytics.kpis.topCustomer.totalSpent,
            outstandingDueINR: analytics.kpis.topCustomer.outstandingDue,
          }
        : null,
    },
    latestDay: analytics.dailyTrend[analytics.dailyTrend.length - 1] ?? null,
    monthlyComparison: analytics.monthlyComparison,
    topProducts: analytics.productPerformance.slice(0, 12),
    categorySales: analytics.categorySales,
    expenseDistribution: analytics.expenseDistribution,
    inventoryAlerts: analytics.inventoryItems.filter((i) => i.status !== 'Healthy'),
    customersWithDue: analytics.customers.filter((c) => c.outstandingDue > 0),
    healthScore: {
      overallScore: analytics.healthScore.overallScore,
      confidence: analytics.healthScore.confidence,
      gradeLabel: analytics.healthScore.gradeLabel,
      subScores: analytics.healthScore.subScores,
    },
    detectedAlerts: analytics.alerts.slice(0, 15).map((a) => ({
      severity: a.severity,
      title: a.title,
      whatHappened: a.whatHappened,
      supportingData: a.supportingData,
      nextAction: a.nextAction,
    })),
  };
}
