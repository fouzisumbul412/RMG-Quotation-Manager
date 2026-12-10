import { NextRequest, NextResponse } from 'next/server';
import { getCustomersServer, updateCustomerServer, deleteCustomerServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;
  const customers = await getCustomersServer();
  const customer = customers.find((c) => c.id === id);

  if (!customer) {
    return NextResponse.json({ success: false, error: 'Customer not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: customer });
}

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'customers:update')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to edit customers.' },
        { status: 403 }
      );
    }

    const updates = await req.json();
    const updated = await updateCustomerServer(id, updates, actor);

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Customer not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'customers:delete')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete customers.' },
        { status: 403 }
      );
    }

    const ok = await deleteCustomerServer(id, actor);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Customer not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Customer deleted successfully.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
