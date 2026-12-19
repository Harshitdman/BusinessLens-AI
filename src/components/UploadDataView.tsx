import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  FileSpreadsheet,
  RefreshCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ColumnFieldKey,
  ColumnMapping,
  ComputedBusinessAnalytics,
  DatasetRole,
  UploadedDataset,
} from '../types/business';
import { parseSpreadsheetFile } from '../engine/spreadsheetParser';

interface UploadDataViewProps {
  datasets: UploadedDataset[];
  analytics: ComputedBusinessAnalytics;
  onAddDataset: (dataset: UploadedDataset) => void;
  onUpdateMapping: (datasetId: string, mapping: ColumnMapping, role: DatasetRole) => void;
  onRemoveDataset: (datasetId: string) => void;
  onLoadDemo: () => void;
}

const MAPPING_FIELDS: Array<{ key: ColumnFieldKey; label: string }> = [
  { key: 'date', label: 'Transaction Date' },
  { key: 'invoiceNo', label: 'Invoice / Bill No' },
  { key: 'product', label: 'Product / Item Name' },
  { key: 'category', label: 'Category' },
  { key: 'quantity', label: 'Quantity Sold' },
  { key: 'purchasePrice', label: 'Purchase Price (Unit Cost)' },
  { key: 'sellingPrice', label: 'Selling Price (Unit Rate)' },
  { key: 'revenue', label: 'Total Sale Amount' },
  { key: 'customer', label: 'Customer / Party Name' },
  { key: 'supplier', label: 'Supplier / Vendor' },
  { key: 'paymentStatus', label: 'Payment Status' },
  { key: 'paidAmount', label: 'Paid Amount' },
  { key: 'dueAmount', label: 'Pending / Due Amount' },
  { key: 'dueDate', label: 'Payment Due Date' },
  { key: 'stockQty', label: 'Stock Quantity' },
  { key: 'reorderLevel', label: 'Reorder Level' },
  { key: 'expenseCategory', label: 'Expense Category' },
  { key: 'expenseAmount', label: 'Expense Amount' },
];

export const UploadDataView: React.FC<UploadDataViewProps> = ({
  datasets,
  analytics,
  onAddDataset,
  onUpdateMapping,
  onRemoveDataset,
  onLoadDemo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedDatasetId, setSelectedDatasetId] = useState<string>(datasets[0]?.id ?? '');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  const activeDataset =
    datasets.find((d) => d.id === selectedDatasetId) ?? datasets[0] ?? null;

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const parsed = await parseSpreadsheetFile(file);
        onAddDataset(parsed);
        setSelectedDatasetId(parsed.id);
        setPage(0);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to parse file.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const pageSize = 10;
  const previewRows = activeDataset
    ? activeDataset.rows.slice(page * pageSize, (page + 1) * pageSize)
    : [];
  const totalPages = activeDataset ? Math.ceil(activeDataset.rows.length / pageSize) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Upload Business Data
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Upload Excel (.xlsx, .xls) or CSV exports. Original files are never modified.
          </p>
        </div>
        <button
          type="button"
          onClick={onLoadDemo}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Explore Live Demo Data</span>
        </button>
      </div>

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isDragging
            ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/20'
            : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          multiple
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />
        <Upload className="w-8 h-8 mx-auto text-slate-400 dark:text-slate-500 mb-3" />
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {uploading ? 'Analyzing spreadsheet...' : 'Drop Excel or CSV files here, or browse'}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Supports Sales Ledgers, Stock Registers, Expense Sheets, or Combined Billing Exports (up to 15 MB)
        </p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="mt-4 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-500 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          Choose Files
        </button>

        {errorMsg && (
          <div className="mt-4 text-xs font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg px-4 py-2 inline-block">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Data Availability Summary */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <div className="text-sm font-semibold text-slate-900 dark:text-white">
          Detected Analysis Capabilities Across Active Datasets
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {[
            { label: 'Sales Transactions', ok: analytics.availability.hasSales },
            { label: 'Purchase Cost / Margins', ok: analytics.availability.hasPurchaseCosts },
            { label: 'Operating Expenses', ok: analytics.availability.hasExpenses },
            { label: 'Inventory Stock Levels', ok: analytics.availability.hasInventory },
            { label: 'Customer Ledger', ok: analytics.availability.hasCustomers },
            { label: 'Payment / Udhaar Due', ok: analytics.availability.hasPayments },
            { label: 'Date Trends', ok: analytics.availability.hasDates },
            { label: 'Product Breakdown', ok: analytics.availability.hasProducts },
          ].map((cap) => (
            <div
              key={cap.label}
              className="flex items-center justify-between px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              <span className="text-slate-700 dark:text-slate-300 truncate">{cap.label}</span>
              <span
                className={`font-semibold shrink-0 ml-2 ${
                  cap.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                {cap.ok ? 'Ready' : 'Missing'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Multi-Dataset List + Column Mapper */}
      {datasets.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Loaded Datasets ({datasets.length})
            </h2>
            <div className="space-y-2">
              {datasets.map((ds) => {
                const selected = activeDataset?.id === ds.id;
                return (
                  <div
                    key={ds.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      selected
                        ? 'border-emerald-600 bg-white dark:bg-slate-900'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDatasetId(ds.id);
                          setPage(0);
                        }}
                        className="text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                            {ds.name}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {ds.rowCount} rows · {ds.columns.length} columns · {ds.role}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveDataset(ds.id)}
                        aria-label={`Remove ${ds.name}`}
                        className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {activeDataset && (
            <div className="lg:col-span-8 space-y-6">
              {/* Column Mapper */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      Column Mapping — {activeDataset.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Adjust auto-detected mappings if your spreadsheet uses custom headers
                    </p>
                  </div>
                  <select
                    value={activeDataset.role}
                    onChange={(e) =>
                      onUpdateMapping(activeDataset.id, activeDataset.mapping, e.target.value as DatasetRole)
                    }
                    className="px-3 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                  >
                    <option value="sales">Role: Sales Ledger</option>
                    <option value="inventory">Role: Inventory Register</option>
                    <option value="expenses">Role: Expense Sheet</option>
                    <option value="combined">Role: Combined Sheet</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {MAPPING_FIELDS.map((field) => (
                    <label key={field.key} className="block space-y-1">
                      <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1">
                        {activeDataset.mapping[field.key] && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        )}
                        <span className="truncate">{field.label}</span>
                      </span>
                      <select
                        value={activeDataset.mapping[field.key] ?? ''}
                        onChange={(e) => {
                          const nextMapping = { ...activeDataset.mapping };
                          if (e.target.value) nextMapping[field.key] = e.target.value;
                          else delete nextMapping[field.key];
                          onUpdateMapping(activeDataset.id, nextMapping, activeDataset.role);
                        }}
                        className="w-full px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
                      >
                        <option value="">-- Not Mapped --</option>
                        {activeDataset.columns.map((col) => (
                          <option key={col.name} value={col.name}>
                            {col.name} ({col.detectedType})
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>

              {/* Data Preview Table */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    Data Preview ({activeDataset.rowCount} rows)
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <button
                      type="button"
                      disabled={page === 0}
                      onClick={() => setPage((p) => Math.max(0, p - 1))}
                      className="px-2.5 py-1 border border-slate-200 dark:border-slate-700 rounded disabled:opacity-40 cursor-pointer"
                    >
                      Prev
                    </button>
                    <span className="font-mono tabular-nums text-slate-500">
                      {page + 1} / {Math.max(1, totalPages)}
                    </span>
                    <button
                      type="button"
                      disabled={page + 1 >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="px-2.5 py-1 border border-slate-200 dark:border-slate-700 rounded disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        {activeDataset.columns.map((c) => (
                          <th key={c.name} className="px-3.5 py-2.5 font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {c.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {previewRows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-950/50">
                          {activeDataset.columns.map((c) => (
                            <td
                              key={c.name}
                              className={`px-3.5 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap ${
                                c.detectedType === 'number' || c.detectedType === 'currency'
                                  ? 'font-mono tabular-nums'
                                  : ''
                              }`}
                            >
                              {String(row[c.name] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
