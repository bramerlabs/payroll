'use client';

import { useState, useEffect } from 'react';
import { Employee } from '@/lib/db';
import styles from './page.module.css';

interface Period {
  month: number;
  year: number;
}

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployees, setSelectedEmployees] = useState<number[]>([]);
  const [selectedPeriods, setSelectedPeriods] = useState<Period[]>([]);
  const [transactionDate, setTransactionDate] = useState<string>('');
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState<Employee>({
    employee_id: '',
    name: '',
    email: '',
    designation: '',
    department: '',
    date_of_joining: '',
    bank_name: '',
    account_number: '',
    ifsc_code: '',
    pan_number: '',
    uan_number: '',
    basic_salary: 0,
    hra: 0,
    special_allowance: 0,
    other_allowances: 0,
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await fetch('/api/employees');
      const data = await response.json();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: ['basic_salary', 'hra', 'special_allowance', 'other_allowances'].includes(name)
        ? parseFloat(value) || 0
        : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingEmployee ? `/api/employees/${editingEmployee.id}` : '/api/employees';
      const method = editingEmployee ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: `Employee ${editingEmployee ? 'updated' : 'added'} successfully!` });
        fetchEmployees();
        resetForm();
        setTimeout(() => setMessage(null), 3000);
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to save employee' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred' });
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData(employee);
    setShowEmployeeForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    try {
      const response = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setMessage({ type: 'success', text: 'Employee deleted successfully!' });
        fetchEmployees();
        setTimeout(() => setMessage(null), 3000);
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to delete employee' });
    }
  };

  const resetForm = () => {
    setFormData({
      employee_id: '',
      name: '',
      email: '',
      designation: '',
      department: '',
      date_of_joining: '',
      bank_name: '',
      account_number: '',
      ifsc_code: '',
      pan_number: '',
      uan_number: '',
      basic_salary: 0,
      hra: 0,
      special_allowance: 0,
      other_allowances: 0,
    });
    setEditingEmployee(null);
    setShowEmployeeForm(false);
  };

  const toggleEmployeeSelection = (id: number) => {
    setSelectedEmployees((prev) =>
      prev.includes(id) ? prev.filter((empId) => empId !== id) : [...prev, id]
    );
  };

  const togglePeriodSelection = (period: Period) => {
    setSelectedPeriods((prev) => {
      const exists = prev.find((p) => p.month === period.month && p.year === period.year);
      if (exists) {
        return prev.filter((p) => !(p.month === period.month && p.year === period.year));
      }
      return [...prev, period];
    });
  };

  const generatePayslips = async () => {
    if (selectedEmployees.length === 0 || selectedPeriods.length === 0) {
      setMessage({ type: 'error', text: 'Please select employees and periods' });
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch('/api/generate-payslips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          employeeIds: selectedEmployees,
          periods: selectedPeriods,
          transactionDate: transactionDate || null,
        }),
      });

      const result = await response.json();
      if (result.success) {
        setMessage({
          type: 'success',
          text: `Generated ${result.generated} payslip(s) successfully!`,
        });

        // Show download links
        if (result.results && result.results.length > 0) {
          const downloadList = result.results.map((r: any) =>
            `${r.employeeName} - ${r.month}/${r.year}`
          ).join(', ');
          console.log('Generated payslips:', downloadList);
        }
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to generate payslips' });
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'An error occurred while generating payslips' });
    } finally {
      setGenerating(false);
    }
  };

  const months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' },
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Payroll Management System</h1>
        <p>Generate payslips with Indian Tax System (New Regime)</p>
      </header>

      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <div className={styles.actions}>
        <button
          className={styles.btnPrimary}
          onClick={() => setShowEmployeeForm(!showEmployeeForm)}
        >
          {showEmployeeForm ? 'Cancel' : '+ Add Employee'}
        </button>
      </div>

      {showEmployeeForm && (
        <div className={styles.formContainer}>
          <h2>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h2>
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Employee ID *</label>
                <input
                  type="text"
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Designation</label>
                <input
                  type="text"
                  name="designation"
                  value={formData.designation}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Date of Joining</label>
                <input
                  type="date"
                  name="date_of_joining"
                  value={formData.date_of_joining}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Bank Name</label>
                <input
                  type="text"
                  name="bank_name"
                  value={formData.bank_name}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Account Number</label>
                <input
                  type="text"
                  name="account_number"
                  value={formData.account_number}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>IFSC Code</label>
                <input
                  type="text"
                  name="ifsc_code"
                  value={formData.ifsc_code}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>PAN Number</label>
                <input
                  type="text"
                  name="pan_number"
                  value={formData.pan_number}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>UAN Number</label>
                <input
                  type="text"
                  name="uan_number"
                  value={formData.uan_number}
                  onChange={handleInputChange}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Basic Salary *</label>
                <input
                  type="number"
                  name="basic_salary"
                  value={formData.basic_salary}
                  onChange={handleInputChange}
                  step="0.01"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>HRA</label>
                <input
                  type="number"
                  name="hra"
                  value={formData.hra}
                  onChange={handleInputChange}
                  step="0.01"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Special Allowance</label>
                <input
                  type="number"
                  name="special_allowance"
                  value={formData.special_allowance}
                  onChange={handleInputChange}
                  step="0.01"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Other Allowances</label>
                <input
                  type="number"
                  name="other_allowances"
                  value={formData.other_allowances}
                  onChange={handleInputChange}
                  step="0.01"
                />
              </div>
            </div>

            <div className={styles.formActions}>
              <button type="submit" className={styles.btnPrimary}>
                {editingEmployee ? 'Update Employee' : 'Add Employee'}
              </button>
              <button type="button" onClick={resetForm} className={styles.btnSecondary}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className={styles.employeeTable}>
        <h2>Employees ({employees.length})</h2>
        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedEmployees(employees.map((emp) => emp.id!));
                      } else {
                        setSelectedEmployees([]);
                      }
                    }}
                    checked={selectedEmployees.length === employees.length && employees.length > 0}
                  />
                </th>
                <th>Emp ID</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Basic Salary</th>
                <th>HRA</th>
                <th>Special Allowance</th>
                <th>Bank Account</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '2rem' }}>
                    No employees found. Add your first employee to get started.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedEmployees.includes(employee.id!)}
                        onChange={() => toggleEmployeeSelection(employee.id!)}
                      />
                    </td>
                    <td>{employee.employee_id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.designation || '-'}</td>
                    <td>{employee.department || '-'}</td>
                    <td>₹{employee.basic_salary.toFixed(2)}</td>
                    <td>₹{(employee.hra || 0).toFixed(2)}</td>
                    <td>₹{(employee.special_allowance || 0).toFixed(2)}</td>
                    <td>{employee.account_number || '-'}</td>
                    <td>
                      <button
                        className={styles.btnEdit}
                        onClick={() => handleEdit(employee)}
                      >
                        Edit
                      </button>
                      <button
                        className={styles.btnDelete}
                        onClick={() => handleDelete(employee.id!)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {employees.length > 0 && (
        <div className={styles.payslipGenerator}>
          <h2>Generate Payslips</h2>

          <div className={styles.generatorSection}>
            <h3>Selected Employees: {selectedEmployees.length}</h3>

            <div className={styles.formGroup}>
              <label>Transaction Date (Optional)</label>
              <input
                type="date"
                value={transactionDate}
                onChange={(e) => setTransactionDate(e.target.value)}
                className={styles.input}
              />
            </div>

            <h3>Select Periods</h3>
            <div className={styles.periodSelector}>
              {years.map((year) => (
                <div key={year} className={styles.yearGroup}>
                  <h4>{year}</h4>
                  <div className={styles.monthGrid}>
                    {months.map((month) => {
                      const isSelected = selectedPeriods.some(
                        (p) => p.month === month.value && p.year === year
                      );
                      return (
                        <button
                          key={`${year}-${month.value}`}
                          className={`${styles.monthBtn} ${
                            isSelected ? styles.selected : ''
                          }`}
                          onClick={() =>
                            togglePeriodSelection({ month: month.value, year })
                          }
                        >
                          {month.label.substring(0, 3)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.summary}>
              <p>
                <strong>Selected Employees:</strong> {selectedEmployees.length}
              </p>
              <p>
                <strong>Selected Periods:</strong> {selectedPeriods.length}
              </p>
              <p>
                <strong>Total Payslips to Generate:</strong>{' '}
                {selectedEmployees.length * selectedPeriods.length}
              </p>
            </div>

            <button
              className={styles.btnGenerate}
              onClick={generatePayslips}
              disabled={generating || selectedEmployees.length === 0 || selectedPeriods.length === 0}
            >
              {generating ? 'Generating...' : 'Generate Payslips'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
