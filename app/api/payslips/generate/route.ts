import { NextRequest, NextResponse } from 'next/server';
import db, { Employee, createPayslip, payslipExists, PayslipInput } from '@/lib/db';
import {
  calculateGrossSalary,
  calculateDeductions,
  calculateNetSalary,
  calculateTotalDeductions,
} from '@/lib/taxCalculations';

export async function POST(request: NextRequest) {
  try {
    const { employeeIds, periods, transactionDate } = await request.json();

    if (!employeeIds || !periods || employeeIds.length === 0 || periods.length === 0) {
      return NextResponse.json(
        { error: 'Employee IDs and periods are required' },
        { status: 400 }
      );
    }

    const results = [];
    const errors = [];
    const warnings = [];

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

          // Check if payslip already exists
          if (payslipExists(employee.id!, month, year)) {
            warnings.push({
              employeeId: employee.id,
              employeeName: employee.name,
              month,
              year,
              message: 'Payslip already exists - will be updated',
            });
          }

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

          // Create payslip data
          const payslipData: PayslipInput = {
            employee_id: employee.id!,
            month,
            year,
            payment_date: transactionDate || undefined,
            basic_salary: salaryComponents.basicSalary,
            hra: salaryComponents.hra,
            dearness_allowance: 0, // Can be customized
            other_allowances: salaryComponents.otherAllowances,
            gross_pay: grossSalary,
            income_tax: deductions.tds,
            provident_fund: deductions.providentFund,
            employee_esi: 0, // Can be customized
            other_deductions: deductions.otherDeductions,
            total_deductions: totalDeductions,
            net_pay: netSalary,
            is_paid: false,
          };

          // Create or update payslip using INSERT OR REPLACE
          const result = createPayslip(payslipData);

          results.push({
            employeeId: employee.id,
            employeeName: employee.name,
            month,
            year,
            payslipId: result.id,
            netPay: netSalary,
          });
        } catch (error: any) {
          console.error('createPayslip error:', error);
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
      warnings: warnings.length > 0 ? warnings : undefined,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error: any) {
    console.error('Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
