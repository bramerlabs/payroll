import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'payroll.db');
const db = new Database(dbPath);

// Initialize database schema
db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    designation TEXT,
    department TEXT,
    date_of_joining TEXT,
    bank_name TEXT,
    account_number TEXT,
    ifsc_code TEXT,
    pan_number TEXT,
    uan_number TEXT,
    basic_salary REAL NOT NULL,
    hra REAL DEFAULT 0,
    special_allowance REAL DEFAULT 0,
    other_allowances REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS payslips (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id INTEGER NOT NULL,
    month INTEGER NOT NULL,
    year INTEGER NOT NULL,
    transaction_date TEXT,
    basic_salary REAL NOT NULL,
    hra REAL DEFAULT 0,
    special_allowance REAL DEFAULT 0,
    other_allowances REAL DEFAULT 0,
    provident_fund REAL DEFAULT 0,
    professional_tax REAL DEFAULT 0,
    tds REAL DEFAULT 0,
    other_deductions REAL DEFAULT 0,
    gross_salary REAL NOT NULL,
    total_deductions REAL NOT NULL,
    net_salary REAL NOT NULL,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id),
    UNIQUE(employee_id, month, year)
  );
`);

export default db;

export interface Employee {
  id?: number;
  employee_id: string;
  name: string;
  email?: string;
  designation?: string;
  department?: string;
  date_of_joining?: string;
  bank_name?: string;
  account_number?: string;
  ifsc_code?: string;
  pan_number?: string;
  uan_number?: string;
  basic_salary: number;
  hra?: number;
  special_allowance?: number;
  other_allowances?: number;
}

export interface Payslip {
  id?: number;
  employee_id: number;
  month: number;
  year: number;
  transaction_date?: string;
  basic_salary: number;
  hra: number;
  special_allowance: number;
  other_allowances: number;
  provident_fund: number;
  professional_tax: number;
  tds: number;
  other_deductions: number;
  gross_salary: number;
  total_deductions: number;
  net_salary: number;
}

export interface PayslipInput {
  employee_id: number;
  month: number;
  year: number;
  basic_salary: number;
  hra?: number;
  dearness_allowance?: number;
  other_allowances?: number;
  gross_pay: number;
  income_tax?: number;
  provident_fund?: number;
  employee_esi?: number;
  other_deductions?: number;
  total_deductions: number;
  net_pay: number;
  payment_date?: string;
  is_paid?: boolean;
}

/**
 * Creates or updates a payslip entry in the database
 * Uses INSERT OR REPLACE to handle duplicate entries gracefully
 */
export function createPayslip(payslipData: PayslipInput): { id: number } {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO payslips (
      employee_id, month, year, transaction_date,
      basic_salary, hra, special_allowance, other_allowances,
      provident_fund, professional_tax, tds, other_deductions,
      gross_salary, total_deductions, net_salary
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    payslipData.employee_id,
    payslipData.month,
    payslipData.year,
    payslipData.payment_date || null,
    payslipData.basic_salary,
    payslipData.hra || 0,
    payslipData.dearness_allowance || 0,
    payslipData.other_allowances || 0,
    payslipData.provident_fund || 0,
    0, // professional_tax
    payslipData.income_tax || 0,
    payslipData.other_deductions || 0,
    payslipData.gross_pay,
    payslipData.total_deductions,
    payslipData.net_pay
  );

  return { id: result.lastInsertRowid as number };
}

/**
 * Checks if a payslip already exists for the given employee, month, and year
 */
export function payslipExists(employee_id: number, month: number, year: number): boolean {
  const stmt = db.prepare('SELECT id FROM payslips WHERE employee_id = ? AND month = ? AND year = ?');
  const result = stmt.get(employee_id, month, year);
  return !!result;
}

/**
 * Gets an existing payslip or returns null
 */
export function getPayslip(employee_id: number, month: number, year: number): Payslip | null {
  const stmt = db.prepare('SELECT * FROM payslips WHERE employee_id = ? AND month = ? AND year = ?');
  const result = stmt.get(employee_id, month, year);
  return result as Payslip | null;
}
