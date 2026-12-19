import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoDatasets } from '../src/data/demoDataset.ts';
import { computeBusinessAnalytics } from '../src/engine/analyticsEngine.ts';
import { autoDetectMapping, detectColumnProfiles } from '../src/engine/spreadsheetParser.ts';
import type { UploadedDataset } from '../src/types/business.ts';

test('Demo dataset computes deterministic KPIs, alerts, and health score', () => {
  const demo = createDemoDatasets();
  const analytics = computeBusinessAnalytics(demo);

  assert.equal(analytics.isDemo, true);
  assert.ok(analytics.kpis.totalRevenue > 300000);
  assert.ok(analytics.kpis.grossProfit !== null);
  assert.ok(analytics.kpis.netProfit !== null);
  assert.ok(analytics.kpis.outstandingPayments !== null && analytics.kpis.outstandingPayments > 50000);
  assert.equal(analytics.kpis.bestPerformingProduct?.product, 'India Gate Basmati Rice 5kg');

  // Built-in anomalies must be caught
  const alertTypes = new Set(analytics.alerts.map((a) => a.type));
  assert.ok(alertTypes.has('duplicate_transaction'));
  assert.ok(alertTypes.has('negative_margin'));
  assert.ok(alertTypes.has('low_stock'));
  assert.ok(alertTypes.has('slow_moving'));
  assert.ok(alertTypes.has('overdue_payment'));
  assert.ok(alertTypes.has('expense_spike'));

  assert.ok(analytics.healthScore.overallScore !== null);
  assert.equal(analytics.healthScore.confidence, 'full');
});

test('Missing expense & cost columns never fabricate Gross/Net Profit or Health Score', () => {
  const rows = [
    { Date: '2026-12-01', Product: 'Rice Bag', Total_Sale: 4500 },
    { Date: '2026-12-02', Product: 'Wheat Bag', Total_Sale: 3200 },
  ];
  const columns = detectColumnProfiles(rows);
  const mapping = autoDetectMapping(columns);

  const partialDs: UploadedDataset = {
    id: 'test-partial',
    name: 'minimal_sales.csv',
    fileType: 'csv',
    role: 'sales',
    isDemo: false,
    uploadedAt: new Date().toISOString(),
    rowCount: rows.length,
    columns,
    mapping,
    rows,
  };

  const analytics = computeBusinessAnalytics([partialDs]);
  assert.equal(analytics.kpis.totalRevenue, 7700);
  assert.equal(analytics.kpis.grossProfit, null);
  assert.equal(analytics.kpis.netProfit, null);
  assert.equal(analytics.kpis.totalExpenses, null);
  assert.equal(analytics.healthScore.overallScore, null);
  assert.equal(analytics.healthScore.confidence, 'insufficient');
});

test('Bad input rows trigger data-entry mistake alert safely', () => {
  const rows = [
    { Date: 'bad-date', Product: 'Soap', Qty: -3, Selling_Price: 40, Total_Sale: -120 },
    { Date: '2026-12-05', Product: 'Oil', Qty: 5, Selling_Price: 150, Total_Sale: 750 },
  ];
  const columns = detectColumnProfiles(rows);
  const mapping = autoDetectMapping(columns);

  const dirtyDs: UploadedDataset = {
    id: 'test-dirty',
    name: 'dirty.csv',
    fileType: 'csv',
    role: 'sales',
    isDemo: false,
    uploadedAt: new Date().toISOString(),
    rowCount: rows.length,
    columns,
    mapping,
    rows,
  };

  const analytics = computeBusinessAnalytics([dirtyDs]);
  assert.ok(analytics.alerts.some((a) => a.type === 'data_entry_error'));
});

test('Empty dataset array returns safe zero state', () => {
  const analytics = computeBusinessAnalytics([]);
  assert.equal(analytics.datasetCount, 0);
  assert.equal(analytics.kpis.totalRevenue, 0);
  assert.equal(analytics.healthScore.overallScore, null);
});
