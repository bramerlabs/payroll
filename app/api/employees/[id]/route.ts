import { NextRequest, NextResponse } from 'next/server';
import db, { Employee } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const employee: Employee = await request.json();
    const id = params.id;

    const stmt = db.prepare(`
      UPDATE employees SET
        employee_id = ?, name = ?, email = ?, designation = ?, department = ?,
        date_of_joining = ?, bank_name = ?, account_number = ?, ifsc_code = ?,
        pan_number = ?, uan_number = ?, basic_salary = ?, hra = ?,
        special_allowance = ?, other_allowances = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);

    stmt.run(
      employee.employee_id,
      employee.name,
      employee.email || null,
      employee.designation || null,
      employee.department || null,
      employee.date_of_joining || null,
      employee.bank_name || null,
      employee.account_number || null,
      employee.ifsc_code || null,
      employee.pan_number || null,
      employee.uan_number || null,
      employee.basic_salary,
      employee.hra || 0,
      employee.special_allowance || 0,
      employee.other_allowances || 0,
      id
    );

    return NextResponse.json({ id, ...employee });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const stmt = db.prepare('DELETE FROM employees WHERE id = ?');
    stmt.run(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
