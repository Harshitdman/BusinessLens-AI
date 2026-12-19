import * as XLSX from 'xlsx';
import {
  ColumnFieldKey,
  ColumnMapping,
  ColumnProfile,
  DatasetRole,
  RawRow,
  UploadedDataset,
} from '../types/business';
import { parseIsoDate, parseNumeric } from '../utils/formatters';

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15 MB safety guard

const FIELD_PATTERNS: Record<ColumnFieldKey, RegExp[]> = {
  date: [/^(invoice_?)?date$/i, /^bill_?date$/i, /^txn_?date$/i, /^tarikh$/i, /^created_?at$/i, /date/i],
  invoiceNo: [/^invoice_?(no|id|num)?$/i, /^bill_?(no|id)?$/i, /^voucher/i, /^order_?id$/i, /^receipt/i],
  product: [/^(item|product)_?name$/i, /^product$/i, /^item$/i, /^sku_?name$/i, /^goods$/i, /^maal$/i, /product|item/i],
  category: [/^category$/i, /^product_?category$/i, /^group$/i, /^dept$/i, /^segment$/i],
  quantity: [/^qty$/i, /^quantity$/i, /^units?$/i, /^sold_?qty$/i, /^pcs$/i],
  purchasePrice: [/^purchase_?price$/i, /^cost_?price$/i, /^landing_?cost$/i, /^buy_?price$/i, /^cp$/i, /purchase.*price|cost.*unit/i],
  sellingPrice: [/^selling_?price$/i, /^sale_?price$/i, /^unit_?price$/i, /^rate$/i, /^mrp$/i, /^sp$/i],
  revenue: [/^total_?sale$/i, /^total_?amount$/i, /^revenue$/i, /^amount$/i, /^net_?amount$/i, /^grand_?total$/i, /^sales$/i, /^total$/i],
  customer: [/^customer(_?name)?$/i, /^party(_?name)?$/i, /^buyer$/i, /^client$/i, /^grahak$/i],
  supplier: [/^supplier(_?name)?$/i, /^vendor(_?name)?$/i, /^distributor$/i],
  expenseCategory: [/^expense_?(category|type|head)$/i, /^exp_?category$/i, /^ledger$/i],
  expenseAmount: [/^expense_?(amount|amt)?$/i, /^exp_?amount$/i, /^kharcha$/i],
  paymentStatus: [/^payment_?status$/i, /^pay_?status$/i, /^status$/i],
  paidAmount: [/^paid_?(amount|amt)?$/i, /^received$/i, /^jama$/i],
  dueAmount: [/^due_?(amount|amt)?$/i, /^balance$/i, /^pending$/i, /^outstanding$/i, /^udhaar$/i, /^receivable$/i],
  dueDate: [/^due_?date$/i, /^payment_?due$/i],
  stockQty: [/^stock_?(qty|quantity)?$/i, /^closing_?stock$/i, /^available_?stock$/i, /^inventory$/i, /^on_?hand$/i, /^stock$/i],
  reorderLevel: [/^reorder_?(level|qty|point)?$/i, /^min_?stock$/i, /^safety_?stock$/i],
};

export function detectColumnProfiles(rows: RawRow[]): ColumnProfile[] {
  if (!rows.length) return [];
  const keySet = new Set<string>();
  for (let i = 0; i < Math.min(rows.length, 50); i++) {
    Object.keys(rows[i]).forEach((k) => {
      if (k && !k.startsWith('__EMPTY')) keySet.add(k);
    });
  }

  return Array.from(keySet).map((col) => {
    const samples: unknown[] = [];
    let nonEmptyCount = 0;
    for (const row of rows) {
      const val = row[col];
      if (val !== null && val !== undefined && String(val).trim() !== '') {
        nonEmptyCount++;
        if (samples.length < 25) samples.push(val);
      }
    }

    let detectedType: ColumnProfile['detectedType'] = 'text';
    if (samples.length > 0) {
      const numericMatches = samples.filter((v) => parseNumeric(v) !== null).length;
      const dateMatches = samples.filter((v) => parseIsoDate(v) !== null).length;
      const hasCurrencySymbol = samples.some((v) => typeof v === 'string' && /[₹$]/.test(v));

      if (numericMatches >= samples.length * 0.8) {
        detectedType = hasCurrencySymbol ? 'currency' : 'number';
      } else if (dateMatches >= samples.length * 0.8) {
        detectedType = 'date';
      }
    }

    return {
      name: col,
      detectedType,
      nonEmptyCount,
      sampleValues: samples.slice(0, 3).map((v) => String(v)),
    };
  });
}

export function autoDetectMapping(columns: ColumnProfile[]): ColumnMapping {
  const mapping: ColumnMapping = {};
  const usedCols = new Set<string>();

  const fieldOrder: ColumnFieldKey[] = [
    'date',
    'invoiceNo',
    'expenseCategory',
    'expenseAmount',
    'stockQty',
    'reorderLevel',
    'product',
    'category',
    'quantity',
    'purchasePrice',
    'sellingPrice',
    'revenue',
    'customer',
    'supplier',
    'paymentStatus',
    'paidAmount',
    'dueAmount',
    'dueDate',
  ];

  for (const field of fieldOrder) {
    const patterns = FIELD_PATTERNS[field];
    for (const regex of patterns) {
      const match = columns.find((c) => !usedCols.has(c.name) && regex.test(c.name.trim()));
      if (match) {
        mapping[field] = match.name;
        usedCols.add(match.name);
        break;
      }
    }
  }

  return mapping;
}

export function inferDatasetRole(mapping: ColumnMapping): DatasetRole {
  const hasSalesSignals = Boolean(mapping.revenue || mapping.sellingPrice || mapping.customer || mapping.invoiceNo);
  const hasExpenseSignals = Boolean(mapping.expenseAmount || mapping.expenseCategory);
  const hasInventorySignals = Boolean(mapping.stockQty);

  if (hasSalesSignals && (hasExpenseSignals || hasInventorySignals)) return 'combined';
  if (hasExpenseSignals && !hasSalesSignals) return 'expenses';
  if (hasInventorySignals && !hasSalesSignals) return 'inventory';
  return 'sales';
}

export async function parseSpreadsheetFile(file: File): Promise<UploadedDataset> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !['xlsx', 'xls', 'csv'].includes(ext)) {
    throw new Error('Unsupported file format. Please upload an .xlsx, .xls, or .csv file.');
  }
  if (file.size === 0) {
    throw new Error('The uploaded file is empty.');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('File exceeds the 15 MB limit. Please split very large exports by quarter.');
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('No worksheets found inside the uploaded file.');
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<RawRow>(worksheet, { defval: '' });

  const cleanedRows = rawRows.filter((row) =>
    Object.values(row).some((val) => val !== null && val !== undefined && String(val).trim() !== '')
  );

  if (cleanedRows.length === 0) {
    throw new Error('The spreadsheet contains no data rows.');
  }

  const columns = detectColumnProfiles(cleanedRows);
  const mapping = autoDetectMapping(columns);
  const role = inferDatasetRole(mapping);

  return {
    id: `ds-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    fileType: ext as 'xlsx' | 'xls' | 'csv',
    role,
    isDemo: false,
    uploadedAt: new Date().toISOString(),
    rowCount: cleanedRows.length,
    columns,
    mapping,
    rows: cleanedRows,
  };
}
