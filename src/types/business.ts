export type NavSectionId =
  | 'overview'
  | 'upload'
  | 'analyst'
  | 'sales'
  | 'pnl'
  | 'inventory'
  | 'customers'
  | 'payments'
  | 'expenses'
  | 'alerts'
  | 'advisor'
  | 'health'
  | 'reports'
  | 'settings';

export type LanguagePreference = 'hinglish' | 'hindi' | 'english';

export type DatasetRole = 'sales' | 'inventory' | 'expenses' | 'combined';

export type ColumnFieldKey =
  | 'date'
  | 'invoiceNo'
  | 'product'
  | 'category'
  | 'quantity'
  | 'purchasePrice'
  | 'sellingPrice'
  | 'revenue'
  | 'customer'
  | 'supplier'
  | 'expenseCategory'
  | 'expenseAmount'
  | 'paymentStatus'
  | 'paidAmount'
  | 'dueAmount'
  | 'dueDate'
  | 'stockQty'
  | 'reorderLevel';

export type ColumnMapping = Partial<Record<ColumnFieldKey, string>>;

export interface RawRow {
  [key: string]: string | number | boolean | null | undefined;
}

export interface ColumnProfile {
  name: string;
  detectedType: 'date' | 'number' | 'currency' | 'text';
  nonEmptyCount: number;
  sampleValues: string[];
}

export interface UploadedDataset {
  id: string;
  name: string;
  fileType: 'xlsx' | 'xls' | 'csv' | 'demo';
  role: DatasetRole;
  isDemo: boolean;
  uploadedAt: string;
  rowCount: number;
  columns: ColumnProfile[];
  mapping: ColumnMapping;
  rows: RawRow[];
}

export interface NormalizedSaleRow {
  datasetId: string;
  rowIndex: number;
  date: string | null;
  monthKey: string | null;
  invoiceNo: string;
  product: string;
  category: string;
  quantity: number;
  purchasePrice: number | null;
  sellingPrice: number | null;
  revenue: number;
  cost: number | null;
  profit: number | null;
  customer: string;
  supplier: string;
  paymentStatus: 'Paid' | 'Pending' | 'Partial' | 'Unknown';
  paidAmount: number;
  dueAmount: number;
  dueDate: string | null;
}

export interface NormalizedInventoryItem {
  product: string;
  category: string;
  supplier: string;
  stockQty: number;
  reorderLevel: number;
  unitCost: number | null;
  sellingPrice: number | null;
  unitsSold: number;
  stockValue: number | null;
  status: 'Out of Stock' | 'Low Stock' | 'Slow Moving' | 'Healthy';
}

export interface NormalizedExpenseRow {
  datasetId: string;
  rowIndex: number;
  date: string | null;
  monthKey: string | null;
  category: string;
  description: string;
  amount: number;
}

export interface CustomerSummary {
  customer: string;
  orders: number;
  totalSpent: number;
  totalPaid: number;
  outstandingDue: number;
  overdueDaysMax: number;
  lastOrderDate: string | null;
  status: 'Clear' | 'Due' | 'Overdue';
}

export interface ProductPerformance {
  product: string;
  category: string;
  unitsSold: number;
  revenue: number;
  cost: number | null;
  profit: number | null;
  marginPct: number | null;
  avgSellingPrice: number;
}

export interface DailyTrendPoint {
  date: string;
  revenue: number;
  profit: number | null;
  orders: number;
}

export interface MonthlyComparisonPoint {
  month: string;
  revenue: number;
  purchaseCost: number;
  expenses: number;
  grossProfit: number | null;
  netProfit: number | null;
}

export interface CategorySalesPoint {
  category: string;
  revenue: number;
  profit: number | null;
  units: number;
  sharePct: number;
}

export interface ExpenseCategoryPoint {
  category: string;
  amount: number;
  sharePct: number;
}

export interface DataAvailability {
  hasSales: boolean;
  hasDates: boolean;
  hasProducts: boolean;
  hasPurchaseCosts: boolean;
  hasExpenses: boolean;
  hasInventory: boolean;
  hasCustomers: boolean;
  hasPayments: boolean;
  missingNotes: string[];
}

export interface SmartAlert {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  type:
    | 'duplicate_transaction'
    | 'negative_margin'
    | 'unusual_price'
    | 'expense_spike'
    | 'low_stock'
    | 'slow_moving'
    | 'overdue_payment'
    | 'sales_drop'
    | 'data_entry_error';
  title: string;
  whatHappened: string;
  whyImportant: string;
  supportingData: string;
  nextAction: string;
}

export interface HealthSubScore {
  key: 'financial' | 'sales' | 'inventory' | 'payment';
  label: string;
  score: number | null;
  available: boolean;
  isEstimate: boolean;
  summary: string;
}

export interface BusinessHealthResult {
  overallScore: number | null;
  gradeLabel: string;
  confidence: 'full' | 'partial' | 'insufficient';
  subScores: HealthSubScore[];
  drivers: Array<{ label: string; impact: 'positive' | 'negative' | 'neutral'; detail: string }>;
  risks: string[];
  missingInformation: string[];
}

export interface AdvisorRecommendation {
  id: string;
  priority: 'Critical' | 'Important' | 'Growth Opportunity';
  title: string;
  rationale: string;
  metricBasis: string;
  nextStep: string;
}

export interface ComputedBusinessAnalytics {
  businessName: string;
  isDemo: boolean;
  datasetCount: number;
  totalRows: number;
  dateRange: { start: string | null; end: string | null };
  kpis: {
    totalRevenue: number;
    totalSalesCount: number;
    totalPurchaseCost: number | null;
    grossProfit: number | null;
    grossMarginPct: number | null;
    totalExpenses: number | null;
    netProfit: number | null;
    outstandingPayments: number | null;
    totalTransactions: number;
    bestPerformingProduct: ProductPerformance | null;
    lowestMarginProduct: ProductPerformance | null;
    topCustomer: CustomerSummary | null;
    revenueGrowthMoMPct: number | null;
  };
  availability: DataAvailability;
  dailyTrend: DailyTrendPoint[];
  monthlyComparison: MonthlyComparisonPoint[];
  productPerformance: ProductPerformance[];
  categorySales: CategorySalesPoint[];
  expenseDistribution: ExpenseCategoryPoint[];
  inventoryItems: NormalizedInventoryItem[];
  customers: CustomerSummary[];
  salesRows: NormalizedSaleRow[];
  expenseRows: NormalizedExpenseRow[];
  alerts: SmartAlert[];
  healthScore: BusinessHealthResult;
  baselineRecommendations: AdvisorRecommendation[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  simpleHindiText?: string;
  isLoadingSimple?: boolean;
  timestamp: string;
  error?: boolean;
}

export type ReportType =
  | 'daily_sales'
  | 'monthly_business'
  | 'profit_loss'
  | 'inventory'
  | 'customer_outstanding'
  | 'expense'
  | 'business_health';

export interface AppSettings {
  businessName: string;
  theme: 'light' | 'dark';
  language: LanguagePreference;
  voiceLang: 'hi-IN' | 'en-IN';
}
