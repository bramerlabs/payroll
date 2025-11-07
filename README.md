# Payroll Management System

A comprehensive payslip generation application built with Next.js, PDFKit, and SQLite. This application generates professional payslips in bulk with Indian Tax System (New Regime) calculations.

## Features

- **Employee Management**: Add, edit, and delete employee records with complete details
- **Salary Components**: Basic salary, HRA, special allowance, and other allowances
- **Indian Tax Calculations**: Automatic tax calculations using New Regime tax slabs
- **Bulk PDF Generation**: Generate payslips for multiple employees and periods
- **Multi-Period Selection**: Select multiple months and years for batch generation
- **Bank Details Management**: Store and display bank account information
- **Professional PDFs**: Clean, professional payslip format with company logo
- **SQLite Database**: Lightweight database for storing employee and payslip data

## Tech Stack

- **Framework**: Next.js 14 (React)
- **Database**: SQLite (better-sqlite3)
- **PDF Generation**: PDFKit
- **Language**: TypeScript
- **Styling**: CSS Modules

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd payroll
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Adding Employees

1. Click the "Add Employee" button
2. Fill in the employee details:
   - Employee ID (required)
   - Name (required)
   - Email
   - Designation
   - Department
   - Date of Joining
   - Bank details (Bank Name, Account Number, IFSC Code)
   - PAN Number
   - UAN Number
   - Basic Salary (required)
   - HRA
   - Special Allowance
   - Other Allowances
3. Click "Add Employee" to save

### Generating Payslips

1. Select employees using the checkboxes in the table
2. Optionally set a transaction date
3. Select the months and years for which you want to generate payslips
4. Review the summary showing total payslips to be generated
5. Click "Generate Payslips"
6. Generated PDFs will be saved in the `public/payslips/` directory

### Tax Calculations (New Regime)

The application automatically calculates:

- **Provident Fund**: 12% of basic salary
- **Professional Tax**: Based on gross salary brackets
- **TDS**: Calculated using New Regime tax slabs:
  - ₹0 - ₹3,00,000: 0%
  - ₹3,00,001 - ₹6,00,000: 5%
  - ₹6,00,001 - ₹9,00,000: 10%
  - ₹9,00,001 - ₹12,00,000: 15%
  - ₹12,00,001 - ₹15,00,000: 20%
  - Above ₹15,00,000: 30%
  - Plus 4% Health and Education Cess
  - Includes standard deduction of ₹50,000
  - Rebate under section 87A for income up to ₹7,00,000

## Project Structure

```
payroll/
├── app/
│   ├── api/
│   │   ├── employees/          # Employee CRUD endpoints
│   │   └── generate-payslips/  # Payslip generation endpoint
│   ├── globals.css
│   ├── layout.tsx
│   ├── page.tsx                # Main UI
│   └── page.module.css
├── lib/
│   ├── db.ts                   # Database initialization and types
│   ├── pdfGenerator.ts         # PDF generation logic
│   └── taxCalculations.ts      # Tax calculation functions
├── public/
│   └── payslips/               # Generated PDF files
├── package.json
├── tsconfig.json
└── README.md
```

## Building for Production

```bash
npm run build
npm start
```

## Features in Detail

### Employee Table
- Sortable columns
- Multi-select functionality
- Inline edit and delete actions
- Displays key information at a glance

### Period Selection
- Visual month selection grid
- Multiple year support
- Shows last 5 years
- Easy selection/deselection

### PDF Payslips Include
- Company logo (placeholder)
- Employee details
- Designation and department
- Bank account information
- Earnings breakdown
- Deductions breakdown
- Gross salary calculation
- Net salary calculation
- Month and year
- Transaction date (optional)

## Database Schema

### Employees Table
- Personal information
- Contact details
- Bank account details
- Tax information (PAN, UAN)
- Salary components

### Payslips Table
- Links to employees
- Month and year
- All salary components
- All deduction components
- Calculated totals
- Generation timestamp

## License

MIT

## Support

For issues and questions, please open an issue on the GitHub repository.
