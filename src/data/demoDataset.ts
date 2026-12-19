import { ColumnProfile, RawRow, UploadedDataset } from '../types/business';

export const DEMO_BUSINESS_NAME = 'Shree Ganesh Kirana & Wholesale Mart (DEMO DATA)';

export const DEMO_QUESTIONS: Array<{ label: string; question: string; lang: string }> = [
  {
    label: 'Net Profit',
    question: 'Mere business ka profit kitna hai?',
    lang: 'Hinglish',
  },
  {
    label: 'Best Product',
    question: 'Sabse profitable product kaunsa hai?',
    lang: 'Hinglish',
  },
  {
    label: 'Pending Udhaar',
    question: 'Kis customer se payment lena baaki hai?',
    lang: 'Hinglish',
  },
  {
    label: 'Business Problems',
    question: 'Mere business mein kya problem hai?',
    lang: 'Hinglish',
  },
  {
    label: '30-Day Plan',
    question: 'Agle 30 din mein mujhe kya karna chahiye?',
    lang: 'Hinglish',
  },
  {
    label: 'Simple Hindi',
    question: 'Aaj aur is mahine ki total sale aur stock ki haalat simple Hindi mein batao.',
    lang: 'Hindi',
  },
];

const salesRows: RawRow[] = [
  // October 2026
  { Date: '2026-10-03', Invoice_No: 'INV-1001', Product: 'Aashirvaad Atta 10kg', Category: 'Staples', Qty: 18, Purchase_Price: 385, Selling_Price: 445, Total_Sale: 8010, Customer: 'Mahesh Kirana Store', Supplier: 'ITC Wholesale', Payment_Status: 'Paid', Paid_Amount: 8010, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-05', Invoice_No: 'INV-1002', Product: 'Fortune Mustard Oil 1L', Category: 'Oils & Ghee', Qty: 40, Purchase_Price: 142, Selling_Price: 168, Total_Sale: 6720, Customer: 'Sharma Provision Store', Supplier: 'Adani Wilmar Dist', Payment_Status: 'Paid', Paid_Amount: 6720, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-08', Invoice_No: 'INV-1003', Product: 'Tata Salt 1kg', Category: 'Staples', Qty: 65, Purchase_Price: 21, Selling_Price: 28, Total_Sale: 1820, Customer: 'Walk-in Retail', Supplier: 'Tata Consumer Dist', Payment_Status: 'Paid', Paid_Amount: 1820, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-11', Invoice_No: 'INV-1004', Product: 'India Gate Basmati Rice 5kg', Category: 'Staples', Qty: 22, Purchase_Price: 495, Selling_Price: 590, Total_Sale: 12980, Customer: 'Annapurna Caterers', Supplier: 'KRBL Depot', Payment_Status: 'Paid', Paid_Amount: 12980, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-14', Invoice_No: 'INV-1005', Product: 'Red Label Tea 500g', Category: 'Beverages', Qty: 25, Purchase_Price: 228, Selling_Price: 275, Total_Sale: 6875, Customer: 'Patel Traders', Supplier: 'HUL Wholesale', Payment_Status: 'Paid', Paid_Amount: 6875, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-17', Invoice_No: 'INV-1006', Product: 'Amul Butter 500g', Category: 'Dairy', Qty: 30, Purchase_Price: 252, Selling_Price: 282, Total_Sale: 8460, Customer: 'New Bombay Bakery', Supplier: 'Amul Dairy Agency', Payment_Status: 'Paid', Paid_Amount: 8460, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-20', Invoice_No: 'INV-1007', Product: 'Surf Excel Matic 2kg', Category: 'Home Care', Qty: 16, Purchase_Price: 360, Selling_Price: 435, Total_Sale: 6960, Customer: 'Laxmi Supermarket', Supplier: 'HUL Wholesale', Payment_Status: 'Paid', Paid_Amount: 6960, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-24', Invoice_No: 'INV-1008', Product: 'Toor Dal Premium 1kg', Category: 'Staples', Qty: 50, Purchase_Price: 138, Selling_Price: 165, Total_Sale: 8250, Customer: 'Annapurna Caterers', Supplier: 'Pune Pulse Traders', Payment_Status: 'Paid', Paid_Amount: 8250, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-28', Invoice_No: 'INV-1009', Product: 'Parle-G Gold 1kg Pack', Category: 'Snacks', Qty: 40, Purchase_Price: 92, Selling_Price: 118, Total_Sale: 4720, Customer: 'Walk-in Retail', Supplier: 'Parle Agency', Payment_Status: 'Paid', Paid_Amount: 4720, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-10-30', Invoice_No: 'INV-1010', Product: 'Aashirvaad Atta 10kg', Category: 'Staples', Qty: 24, Purchase_Price: 385, Selling_Price: 445, Total_Sale: 10680, Customer: 'Patel Traders', Supplier: 'ITC Wholesale', Payment_Status: 'Paid', Paid_Amount: 10680, Due_Amount: 0, Due_Date: '' },

  // November 2026
  { Date: '2026-11-02', Invoice_No: 'INV-1011', Product: 'India Gate Basmati Rice 5kg', Category: 'Staples', Qty: 30, Purchase_Price: 495, Selling_Price: 595, Total_Sale: 17850, Customer: 'Annapurna Caterers', Supplier: 'KRBL Depot', Payment_Status: 'Paid', Paid_Amount: 17850, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-11-04', Invoice_No: 'INV-1012', Product: 'Fortune Mustard Oil 1L', Category: 'Oils & Ghee', Qty: 55, Purchase_Price: 142, Selling_Price: 170, Total_Sale: 9350, Customer: 'Mahesh Kirana Store', Supplier: 'Adani Wilmar Dist', Payment_Status: 'Paid', Paid_Amount: 9350, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-11-07', Invoice_No: 'INV-1013', Product: 'Aashirvaad Atta 10kg', Category: 'Staples', Qty: 32, Purchase_Price: 385, Selling_Price: 448, Total_Sale: 14336, Customer: 'Sharma Provision Store', Supplier: 'ITC Wholesale', Payment_Status: 'Pending', Paid_Amount: 0, Due_Amount: 14336, Due_Date: '2026-11-17' },
  { Date: '2026-11-10', Invoice_No: 'INV-1014', Product: 'Red Label Tea 500g', Category: 'Beverages', Qty: 35, Purchase_Price: 228, Selling_Price: 278, Total_Sale: 9730, Customer: 'Laxmi Supermarket', Supplier: 'HUL Wholesale', Payment_Status: 'Paid', Paid_Amount: 9730, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-11-13', Invoice_No: 'INV-1015', Product: 'Amul Ghee 1L Tin', Category: 'Oils & Ghee', Qty: 18, Purchase_Price: 545, Selling_Price: 640, Total_Sale: 11520, Customer: 'Annapurna Caterers', Supplier: 'Amul Dairy Agency', Payment_Status: 'Paid', Paid_Amount: 11520, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-11-16', Invoice_No: 'INV-1016', Product: 'Surf Excel Matic 2kg', Category: 'Home Care', Qty: 22, Purchase_Price: 360, Selling_Price: 438, Total_Sale: 9636, Customer: 'Patel Traders', Supplier: 'HUL Wholesale', Payment_Status: 'Partial', Paid_Amount: 4000, Due_Amount: 5636, Due_Date: '2026-11-26' },
  { Date: '2026-11-19', Invoice_No: 'INV-1017', Product: 'Tata Salt 1kg', Category: 'Staples', Qty: 80, Purchase_Price: 21, Selling_Price: 28, Total_Sale: 2240, Customer: 'Walk-in Retail', Supplier: 'Tata Consumer Dist', Payment_Status: 'Paid', Paid_Amount: 2240, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-11-22', Invoice_No: 'INV-1018', Product: 'Toor Dal Premium 1kg', Category: 'Staples', Qty: 60, Purchase_Price: 138, Selling_Price: 168, Total_Sale: 10080, Customer: 'Sharma Provision Store', Supplier: 'Pune Pulse Traders', Payment_Status: 'Pending', Paid_Amount: 0, Due_Amount: 10080, Due_Date: '2026-12-02' },
  { Date: '2026-11-25', Invoice_No: 'INV-1019', Product: 'Amul Butter 500g', Category: 'Dairy', Qty: 25, Purchase_Price: 262, Selling_Price: 245, Total_Sale: 6125, Customer: 'New Bombay Bakery', Supplier: 'Amul Dairy Agency', Payment_Status: 'Paid', Paid_Amount: 6125, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-11-28', Invoice_No: 'INV-1020', Product: 'Organic Quinoa 500g', Category: 'Health Foods', Qty: 2, Purchase_Price: 240, Selling_Price: 295, Total_Sale: 590, Customer: 'Walk-in Retail', Supplier: 'NatureFoods Dist', Payment_Status: 'Paid', Paid_Amount: 590, Due_Amount: 0, Due_Date: '' },

  // December 2026 (Current Month)
  { Date: '2026-12-01', Invoice_No: 'INV-1021', Product: 'India Gate Basmati Rice 5kg', Category: 'Staples', Qty: 36, Purchase_Price: 495, Selling_Price: 600, Total_Sale: 21600, Customer: 'Annapurna Caterers', Supplier: 'KRBL Depot', Payment_Status: 'Paid', Paid_Amount: 21600, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-03', Invoice_No: 'INV-1022', Product: 'Aashirvaad Atta 10kg', Category: 'Staples', Qty: 40, Purchase_Price: 385, Selling_Price: 452, Total_Sale: 18080, Customer: 'Laxmi Supermarket', Supplier: 'ITC Wholesale', Payment_Status: 'Paid', Paid_Amount: 18080, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-05', Invoice_No: 'INV-1023', Product: 'Fortune Mustard Oil 1L', Category: 'Oils & Ghee', Qty: 62, Purchase_Price: 142, Selling_Price: 172, Total_Sale: 10664, Customer: 'Mahesh Kirana Store', Supplier: 'Adani Wilmar Dist', Payment_Status: 'Paid', Paid_Amount: 10664, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-07', Invoice_No: 'INV-1024', Product: 'Amul Ghee 1L Tin', Category: 'Oils & Ghee', Qty: 24, Purchase_Price: 545, Selling_Price: 645, Total_Sale: 15480, Customer: 'Patel Traders', Supplier: 'Amul Dairy Agency', Payment_Status: 'Pending', Paid_Amount: 0, Due_Amount: 15480, Due_Date: '2026-12-22' },
  { Date: '2026-12-09', Invoice_No: 'INV-1025', Product: 'Red Label Tea 500g', Category: 'Beverages', Qty: 40, Purchase_Price: 228, Selling_Price: 280, Total_Sale: 11200, Customer: 'Annapurna Caterers', Supplier: 'HUL Wholesale', Payment_Status: 'Paid', Paid_Amount: 11200, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-11', Invoice_No: 'INV-1026', Product: 'Toor Dal Premium 1kg', Category: 'Staples', Qty: 70, Purchase_Price: 138, Selling_Price: 170, Total_Sale: 11900, Customer: 'Mahesh Kirana Store', Supplier: 'Pune Pulse Traders', Payment_Status: 'Paid', Paid_Amount: 11900, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-12', Invoice_No: 'INV-1027', Product: 'Surf Excel Matic 2kg', Category: 'Home Care', Qty: 28, Purchase_Price: 360, Selling_Price: 440, Total_Sale: 12320, Customer: 'Laxmi Supermarket', Supplier: 'HUL Wholesale', Payment_Status: 'Paid', Paid_Amount: 12320, Due_Amount: 0, Due_Date: '' },
  // Duplicate invoice anomaly
  { Date: '2026-12-12', Invoice_No: 'INV-1027', Product: 'Surf Excel Matic 2kg', Category: 'Home Care', Qty: 28, Purchase_Price: 360, Selling_Price: 440, Total_Sale: 12320, Customer: 'Laxmi Supermarket', Supplier: 'HUL Wholesale', Payment_Status: 'Paid', Paid_Amount: 12320, Due_Amount: 0, Due_Date: '' },
  // Unusual low sales day anomaly on Dec 13
  { Date: '2026-12-13', Invoice_No: 'INV-1028', Product: 'Parle-G Gold 1kg Pack', Category: 'Snacks', Qty: 10, Purchase_Price: 92, Selling_Price: 120, Total_Sale: 1200, Customer: 'Walk-in Retail', Supplier: 'Parle Agency', Payment_Status: 'Paid', Paid_Amount: 1200, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-15', Invoice_No: 'INV-1029', Product: 'India Gate Basmati Rice 5kg', Category: 'Staples', Qty: 34, Purchase_Price: 495, Selling_Price: 600, Total_Sale: 20400, Customer: 'Mahesh Kirana Store', Supplier: 'KRBL Depot', Payment_Status: 'Partial', Paid_Amount: 12000, Due_Amount: 8400, Due_Date: '2026-12-28' },
  { Date: '2026-12-16', Invoice_No: 'INV-1030', Product: 'Amul Butter 500g', Category: 'Dairy', Qty: 20, Purchase_Price: 262, Selling_Price: 248, Total_Sale: 4960, Customer: 'New Bombay Bakery', Supplier: 'Amul Dairy Agency', Payment_Status: 'Paid', Paid_Amount: 4960, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-17', Invoice_No: 'INV-1031', Product: 'Aashirvaad Atta 10kg', Category: 'Staples', Qty: 35, Purchase_Price: 385, Selling_Price: 455, Total_Sale: 15925, Customer: 'Annapurna Caterers', Supplier: 'ITC Wholesale', Payment_Status: 'Paid', Paid_Amount: 15925, Due_Amount: 0, Due_Date: '' },
  { Date: '2026-12-18', Invoice_No: 'INV-1032', Product: 'Tata Salt 1kg', Category: 'Staples', Qty: 90, Purchase_Price: 21, Selling_Price: 28, Total_Sale: 2520, Customer: 'Walk-in Retail', Supplier: 'Tata Consumer Dist', Payment_Status: 'Paid', Paid_Amount: 2520, Due_Amount: 0, Due_Date: '' },
];

const inventoryRows: RawRow[] = [
  { Product: 'Aashirvaad Atta 10kg', Category: 'Staples', Supplier: 'ITC Wholesale', Stock_Qty: 38, Reorder_Level: 15, Purchase_Price: 385, Selling_Price: 455 },
  { Product: 'Fortune Mustard Oil 1L', Category: 'Oils & Ghee', Supplier: 'Adani Wilmar Dist', Stock_Qty: 6, Reorder_Level: 20, Purchase_Price: 142, Selling_Price: 172 },
  { Product: 'Tata Salt 1kg', Category: 'Staples', Supplier: 'Tata Consumer Dist', Stock_Qty: 4, Reorder_Level: 25, Purchase_Price: 21, Selling_Price: 28 },
  { Product: 'India Gate Basmati Rice 5kg', Category: 'Staples', Supplier: 'KRBL Depot', Stock_Qty: 26, Reorder_Level: 12, Purchase_Price: 495, Selling_Price: 600 },
  { Product: 'Red Label Tea 500g', Category: 'Beverages', Supplier: 'HUL Wholesale', Stock_Qty: 19, Reorder_Level: 12, Purchase_Price: 228, Selling_Price: 280 },
  { Product: 'Amul Butter 500g', Category: 'Dairy', Supplier: 'Amul Dairy Agency', Stock_Qty: 14, Reorder_Level: 10, Purchase_Price: 262, Selling_Price: 248 },
  { Product: 'Amul Ghee 1L Tin', Category: 'Oils & Ghee', Supplier: 'Amul Dairy Agency', Stock_Qty: 9, Reorder_Level: 10, Purchase_Price: 545, Selling_Price: 645 },
  { Product: 'Surf Excel Matic 2kg', Category: 'Home Care', Supplier: 'HUL Wholesale', Stock_Qty: 21, Reorder_Level: 10, Purchase_Price: 360, Selling_Price: 440 },
  { Product: 'Toor Dal Premium 1kg', Category: 'Staples', Supplier: 'Pune Pulse Traders', Stock_Qty: 34, Reorder_Level: 20, Purchase_Price: 138, Selling_Price: 170 },
  { Product: 'Parle-G Gold 1kg Pack', Category: 'Snacks', Supplier: 'Parle Agency', Stock_Qty: 29, Reorder_Level: 15, Purchase_Price: 92, Selling_Price: 120 },
  { Product: 'Organic Quinoa 500g', Category: 'Health Foods', Supplier: 'NatureFoods Dist', Stock_Qty: 48, Reorder_Level: 8, Purchase_Price: 240, Selling_Price: 295 },
];

const expenseRows: RawRow[] = [
  // October 2026
  { Date: '2026-10-05', Expense_Category: 'Shop Rent', Description: 'Monthly Godown & Shop Rent', Expense_Amount: 18000 },
  { Date: '2026-10-12', Expense_Category: 'Staff Salary', Description: '2 Helpers + Billing Staff', Expense_Amount: 24000 },
  { Date: '2026-10-18', Expense_Category: 'Electricity & Cold Storage', Description: 'MSEB Commercial Bill', Expense_Amount: 4800 },
  { Date: '2026-10-25', Expense_Category: 'Transport & Delivery', Description: 'Local Tempo & Fuel', Expense_Amount: 4200 },
  // November 2026
  { Date: '2026-11-05', Expense_Category: 'Shop Rent', Description: 'Monthly Godown & Shop Rent', Expense_Amount: 18000 },
  { Date: '2026-11-12', Expense_Category: 'Staff Salary', Description: '2 Helpers + Billing Staff', Expense_Amount: 24000 },
  { Date: '2026-11-18', Expense_Category: 'Electricity & Cold Storage', Description: 'MSEB Commercial Bill', Expense_Amount: 5100 },
  { Date: '2026-11-26', Expense_Category: 'Transport & Delivery', Description: 'Local Tempo & Fuel', Expense_Amount: 4600 },
  // December 2026 (Expense spike in Electricity & Transport)
  { Date: '2026-12-05', Expense_Category: 'Shop Rent', Description: 'Monthly Godown & Shop Rent', Expense_Amount: 18000 },
  { Date: '2026-12-12', Expense_Category: 'Staff Salary', Description: '2 Helpers + Billing Staff', Expense_Amount: 24000 },
  { Date: '2026-12-15', Expense_Category: 'Electricity & Cold Storage', Description: 'Freezer Compressor Fault + Surge Bill', Expense_Amount: 8900 },
  { Date: '2026-12-17', Expense_Category: 'Transport & Delivery', Description: 'Urgent Ad-hoc Tempo Rentals', Expense_Amount: 7800 },
];

function profileRows(rows: RawRow[]): ColumnProfile[] {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]);
  return keys.map((key) => {
    const vals = rows.map((r) => r[key]).filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
    const isNum = vals.length > 0 && vals.every((v) => typeof v === 'number' || !Number.isNaN(Number(v)));
    const isDate = !isNum && vals.length > 0 && vals.every((v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v)));
    return {
      name: key,
      detectedType: isDate ? 'date' : isNum ? 'number' : 'text',
      nonEmptyCount: vals.length,
      sampleValues: vals.slice(0, 3).map(String),
    };
  });
}

export function createDemoDatasets(): UploadedDataset[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'demo-sales',
      name: 'DEMO_Sales_Billing_Ledger_Q4_2026.xlsx',
      fileType: 'demo',
      role: 'sales',
      isDemo: true,
      uploadedAt: now,
      rowCount: salesRows.length,
      columns: profileRows(salesRows),
      mapping: {
        date: 'Date',
        invoiceNo: 'Invoice_No',
        product: 'Product',
        category: 'Category',
        quantity: 'Qty',
        purchasePrice: 'Purchase_Price',
        sellingPrice: 'Selling_Price',
        revenue: 'Total_Sale',
        customer: 'Customer',
        supplier: 'Supplier',
        paymentStatus: 'Payment_Status',
        paidAmount: 'Paid_Amount',
        dueAmount: 'Due_Amount',
        dueDate: 'Due_Date',
      },
      rows: salesRows,
    },
    {
      id: 'demo-inventory',
      name: 'DEMO_Warehouse_Stock_Register.xlsx',
      fileType: 'demo',
      role: 'inventory',
      isDemo: true,
      uploadedAt: now,
      rowCount: inventoryRows.length,
      columns: profileRows(inventoryRows),
      mapping: {
        product: 'Product',
        category: 'Category',
        supplier: 'Supplier',
        stockQty: 'Stock_Qty',
        reorderLevel: 'Reorder_Level',
        purchasePrice: 'Purchase_Price',
        sellingPrice: 'Selling_Price',
      },
      rows: inventoryRows,
    },
    {
      id: 'demo-expenses',
      name: 'DEMO_Monthly_Operating_Expenses.csv',
      fileType: 'demo',
      role: 'expenses',
      isDemo: true,
      uploadedAt: now,
      rowCount: expenseRows.length,
      columns: profileRows(expenseRows),
      mapping: {
        date: 'Date',
        expenseCategory: 'Expense_Category',
        expenseAmount: 'Expense_Amount',
      },
      rows: expenseRows,
    },
  ];
}
