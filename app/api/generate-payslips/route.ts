import { NextRequest, NextResponse } from 'next/server';
import db, { Employee, Payslip } from '@/lib/db';
import {
  calculateGrossSalary,
  calculateDeductions,
  calculateNetSalary,
  calculateTotalDeductions,
} from '@/lib/taxCalculations';
import {
  generatePayslipPDF,
  ensurePayslipsDirectory,
  generatePayslipFilename,
  PayslipData,
} from '@/lib/pdfGenerator';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { employeeIds, periods, transactionDate } = await request.json();

    if (!employeeIds || !periods || employeeIds.length === 0 || periods.length === 0) {
      return NextResponse.json(
        { error: 'Employee IDs and periods are required' },
        { status: 400 }
      );
    }

    ensurePayslipsDirectory();

    const results = [];
    const errors = [];

    for (const employeeId of employeeIds) {
      // Get employee data
      const employeeStmt = db.prepare('SELECT * FROM employees WHERE id = ?');
      const employee = employeeStmt.get(employeeId) as Employee;

      if (!employee) {
        errors.push({ employeeId, error: 'Employee not found' });
        continue;
      }

      for (const period of periods) {
        try {
          const { month, year } = period;

          // Calculate salary components
          const salaryComponents = {
            basicSalary: employee.basic_salary,
            hra: employee.hra || 0,
            specialAllowance: employee.special_allowance || 0,
            otherAllowances: employee.other_allowances || 0,
          };

          const grossSalary = calculateGrossSalary(salaryComponents);
          const deductions = calculateDeductions(salaryComponents);
          const totalDeductions = calculateTotalDeductions(deductions);
          const netSalary = calculateNetSalary(salaryComponents, deductions);

          // Save or update payslip in database
          const payslipData: Payslip = {
            employee_id: employee.id!,
            month,
            year,
            transaction_date: transactionDate || null,
            basic_salary: salaryComponents.basicSalary,
            hra: salaryComponents.hra,
            special_allowance: salaryComponents.specialAllowance,
            other_allowances: salaryComponents.otherAllowances,
            provident_fund: deductions.providentFund,
            professional_tax: deductions.professionalTax,
            tds: deductions.tds,
            other_deductions: deductions.otherDeductions,
            gross_salary: grossSalary,
            total_deductions: totalDeductions,
            net_salary: netSalary,
          };

          const insertStmt = db.prepare(`
            INSERT OR REPLACE INTO payslips (
              employee_id, month, year, transaction_date,
              basic_salary, hra, special_allowance, other_allowances,
              provident_fund, professional_tax, tds, other_deductions,
              gross_salary, total_deductions, net_salary
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `);

          insertStmt.run(
            payslipData.employee_id,
            payslipData.month,
            payslipData.year,
            payslipData.transaction_date,
            payslipData.basic_salary,
            payslipData.hra,
            payslipData.special_allowance,
            payslipData.other_allowances,
            payslipData.provident_fund,
            payslipData.professional_tax,
            payslipData.tds,
            payslipData.other_deductions,
            payslipData.gross_salary,
            payslipData.total_deductions,
            payslipData.net_salary
          );

          // Generate PDF
          const filename = generatePayslipFilename(employee.employee_id, month, year);
          const outputPath = path.join(process.cwd(), 'public', 'payslips', filename);

          const payslipWithEmployee: PayslipData = {
            ...payslipData,
            employeeData: employee,
          };

          await generatePayslipPDF(payslipWithEmployee, outputPath);

          results.push({
            employeeId: employee.id,
            employeeName: employee.name,
            month,
            year,
            filename,
            downloadUrl: `/payslips/${filename}`,
          });
        } catch (error: any) {
          errors.push({
            employeeId: employee.id,
            employeeName: employee.name,
            month: period.month,
            year: period.year,
            error: error.message,
          });
        }
      }
    }

    return NextResponse.json({
      success: results.length > 0,
      generated: results.length,
      results,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
