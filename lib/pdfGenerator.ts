import PDFDocument from 'pdfkit';
import { Employee, Payslip } from './db';
import fs from 'fs';
import path from 'path';

const monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export interface PayslipData extends Payslip {
  employeeData: Employee;
}

export function generatePayslipPDF(
  payslipData: PayslipData,
  outputPath: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const writeStream = fs.createWriteStream(outputPath);

      doc.pipe(writeStream);

      // Header - Logo placeholder and company info
      doc.fontSize(10).fillColor('#666666');
      doc.rect(50, 50, 80, 60).stroke();
      doc.text('BRAMER', 60, 75, { width: 60, align: 'center' });
      doc.text('LOGO', 60, 90, { width: 60, align: 'center' });

      doc.fontSize(18).fillColor('#000000');
      doc.text('PAYSLIP', 200, 60, { align: 'center', width: 200 });

      doc.fontSize(10).fillColor('#666666');
      const monthYear = `${monthNames[payslipData.month - 1]} ${payslipData.year}`;
      doc.text(monthYear, 200, 85, { align: 'center', width: 200 });

      // Draw line separator
      doc.moveTo(50, 130).lineTo(545, 130).stroke();

      // Employee Details Section
      let yPosition = 150;
      doc.fontSize(12).fillColor('#000000').font('Helvetica-Bold');
      doc.text('EMPLOYEE DETAILS', 50, yPosition);

      yPosition += 25;
      doc.fontSize(10).font('Helvetica');

      // Employee info in two columns
      const leftCol = 50;
      const rightCol = 300;

      doc.text('Employee ID:', leftCol, yPosition);
      doc.text(payslipData.employeeData.employee_id, leftCol + 100, yPosition);

      doc.text('Employee Name:', leftCol, yPosition + 20);
      doc.text(payslipData.employeeData.name, leftCol + 100, yPosition + 20);

      doc.text('Designation:', leftCol, yPosition + 40);
      doc.text(payslipData.employeeData.designation || 'N/A', leftCol + 100, yPosition + 40);

      doc.text('Department:', leftCol, yPosition + 60);
      doc.text(payslipData.employeeData.department || 'N/A', leftCol + 100, yPosition + 60);

      if (payslipData.employeeData.pan_number) {
        doc.text('PAN Number:', rightCol, yPosition);
        doc.text(payslipData.employeeData.pan_number, rightCol + 80, yPosition);
      }

      if (payslipData.employeeData.uan_number) {
        doc.text('UAN Number:', rightCol, yPosition + 20);
        doc.text(payslipData.employeeData.uan_number, rightCol + 80, yPosition + 20);
      }

      if (payslipData.transaction_date) {
        doc.text('Payment Date:', rightCol, yPosition + 40);
        doc.text(payslipData.transaction_date, rightCol + 80, yPosition + 40);
      }

      yPosition += 100;

      // Bank Details Section
      doc.moveTo(50, yPosition).lineTo(545, yPosition).stroke();
      yPosition += 15;

      doc.fontSize(12).font('Helvetica-Bold');
      doc.text('BANK DETAILS', 50, yPosition);

      yPosition += 25;
      doc.fontSize(10).font('Helvetica');

      doc.text('Bank Name:', leftCol, yPosition);
      doc.text(payslipData.employeeData.bank_name || 'N/A', leftCol + 100, yPosition);

      doc.text('Account Number:', leftCol, yPosition + 20);
      doc.text(payslipData.employeeData.account_number || 'N/A', leftCol + 100, yPosition + 20);

      doc.text('IFSC Code:', rightCol, yPosition);
      doc.text(payslipData.employeeData.ifsc_code || 'N/A', rightCol + 80, yPosition);

      yPosition += 60;

      // Earnings and Deductions Table
      doc.moveTo(50, yPosition).lineTo(545, yPosition).stroke();
      yPosition += 15;

      doc.fontSize(12).font('Helvetica-Bold');
      doc.text('EARNINGS', 50, yPosition);
      doc.text('DEDUCTIONS', 300, yPosition);

      yPosition += 25;
      doc.fontSize(10).font('Helvetica');

      // Earnings column
      const earningsItems = [
        { label: 'Basic Salary', amount: payslipData.basic_salary },
        { label: 'HRA', amount: payslipData.hra },
        { label: 'Special Allowance', amount: payslipData.special_allowance },
        { label: 'Other Allowances', amount: payslipData.other_allowances },
      ];

      let earningsY = yPosition;
      earningsItems.forEach((item) => {
        if (item.amount > 0) {
          doc.text(item.label, leftCol, earningsY);
          doc.text(`₹ ${item.amount.toFixed(2)}`, leftCol + 150, earningsY, { align: 'right', width: 80 });
          earningsY += 20;
        }
      });

      // Deductions column
      const deductionsItems = [
        { label: 'Provident Fund', amount: payslipData.provident_fund },
        { label: 'Professional Tax', amount: payslipData.professional_tax },
        { label: 'TDS', amount: payslipData.tds },
        { label: 'Other Deductions', amount: payslipData.other_deductions },
      ];

      let deductionsY = yPosition;
      deductionsItems.forEach((item) => {
        if (item.amount > 0) {
          doc.text(item.label, rightCol, deductionsY);
          doc.text(`₹ ${item.amount.toFixed(2)}`, rightCol + 150, deductionsY, { align: 'right', width: 80 });
          deductionsY += 20;
        }
      });

      const maxY = Math.max(earningsY, deductionsY) + 10;

      // Totals
      doc.moveTo(50, maxY).lineTo(545, maxY).stroke();

      doc.fontSize(11).font('Helvetica-Bold');
      doc.text('Gross Salary', leftCol, maxY + 10);
      doc.text(`₹ ${payslipData.gross_salary.toFixed(2)}`, leftCol + 150, maxY + 10, { align: 'right', width: 80 });

      doc.text('Total Deductions', rightCol, maxY + 10);
      doc.text(`₹ ${payslipData.total_deductions.toFixed(2)}`, rightCol + 150, maxY + 10, { align: 'right', width: 80 });

      // Net Salary
      doc.moveTo(50, maxY + 40).lineTo(545, maxY + 40).stroke();

      doc.fontSize(14).fillColor('#2c5f2d');
      doc.text('NET SALARY', 50, maxY + 50);
      doc.text(`₹ ${payslipData.net_salary.toFixed(2)}`, 350, maxY + 50, { align: 'right', width: 145 });

      doc.fillColor('#000000');

      // Footer
      const footerY = 750;
      doc.fontSize(8).fillColor('#666666');
      doc.text(
        'This is a computer-generated document and does not require a signature.',
        50,
        footerY,
        { align: 'center', width: 495 }
      );

      doc.end();

      writeStream.on('finish', () => {
        resolve();
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    } catch (error) {
      reject(error);
    }
  });
}

export function ensurePayslipsDirectory(): void {
  const payslipsDir = path.join(process.cwd(), 'public', 'payslips');
  if (!fs.existsSync(payslipsDir)) {
    fs.mkdirSync(payslipsDir, { recursive: true });
  }
}

export function generatePayslipFilename(
  employeeId: string,
  month: number,
  year: number
): string {
  const monthStr = month.toString().padStart(2, '0');
  return `payslip_${employeeId}_${year}_${monthStr}.pdf`;
}
