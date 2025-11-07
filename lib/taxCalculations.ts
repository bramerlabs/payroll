// Indian Tax Calculations - New Regime (FY 2023-24)
// New regime tax slabs:
// 0 - 3,00,000: 0%
// 3,00,001 - 6,00,000: 5%
// 6,00,001 - 9,00,000: 10%
// 9,00,001 - 12,00,000: 15%
// 12,00,001 - 15,00,000: 20%
// Above 15,00,000: 30%

export interface SalaryComponents {
  basicSalary: number;
  hra: number;
  specialAllowance: number;
  otherAllowances: number;
}

export interface Deductions {
  providentFund: number;
  professionalTax: number;
  tds: number;
  otherDeductions: number;
}

export function calculateGrossSalary(components: SalaryComponents): number {
  return (
    components.basicSalary +
    components.hra +
    components.specialAllowance +
    components.otherAllowances
  );
}

export function calculateProvidentFund(basicSalary: number): number {
  // Employee PF contribution is 12% of basic salary
  return Math.round((basicSalary * 0.12) * 100) / 100;
}

export function calculateProfessionalTax(grossSalary: number): number {
  // Professional tax varies by state, using a standard calculation
  // Maximum PT in most states is Rs. 2500 per year (approx 208 per month)
  if (grossSalary > 20000) {
    return 200;
  } else if (grossSalary > 10000) {
    return 150;
  } else if (grossSalary > 7500) {
    return 100;
  }
  return 0;
}

export function calculateAnnualTDS(annualGrossSalary: number): number {
  // Standard deduction under new regime: Rs. 50,000
  const standardDeduction = 50000;
  const taxableIncome = Math.max(0, annualGrossSalary - standardDeduction);

  let tax = 0;

  if (taxableIncome <= 300000) {
    tax = 0;
  } else if (taxableIncome <= 600000) {
    tax = (taxableIncome - 300000) * 0.05;
  } else if (taxableIncome <= 900000) {
    tax = 15000 + (taxableIncome - 600000) * 0.10;
  } else if (taxableIncome <= 1200000) {
    tax = 45000 + (taxableIncome - 900000) * 0.15;
  } else if (taxableIncome <= 1500000) {
    tax = 90000 + (taxableIncome - 1200000) * 0.20;
  } else {
    tax = 150000 + (taxableIncome - 1500000) * 0.30;
  }

  // Add 4% Health and Education Cess
  tax = tax * 1.04;

  // Rebate under section 87A for income up to 7 lakhs
  if (taxableIncome <= 700000) {
    tax = Math.max(0, tax - 25000);
  }

  return Math.round(tax);
}

export function calculateMonthlyTDS(annualGrossSalary: number): number {
  const annualTDS = calculateAnnualTDS(annualGrossSalary);
  return Math.round((annualTDS / 12) * 100) / 100;
}

export function calculateDeductions(
  components: SalaryComponents,
  customDeductions?: Partial<Deductions>
): Deductions {
  const grossSalary = calculateGrossSalary(components);
  const annualGrossSalary = grossSalary * 12;

  return {
    providentFund: customDeductions?.providentFund ?? calculateProvidentFund(components.basicSalary),
    professionalTax: customDeductions?.professionalTax ?? calculateProfessionalTax(grossSalary),
    tds: customDeductions?.tds ?? calculateMonthlyTDS(annualGrossSalary),
    otherDeductions: customDeductions?.otherDeductions ?? 0,
  };
}

export function calculateNetSalary(
  components: SalaryComponents,
  deductions: Deductions
): number {
  const grossSalary = calculateGrossSalary(components);
  const totalDeductions =
    deductions.providentFund +
    deductions.professionalTax +
    deductions.tds +
    deductions.otherDeductions;

  return Math.round((grossSalary - totalDeductions) * 100) / 100;
}

export function calculateTotalDeductions(deductions: Deductions): number {
  return (
    deductions.providentFund +
    deductions.professionalTax +
    deductions.tds +
    deductions.otherDeductions
  );
}
