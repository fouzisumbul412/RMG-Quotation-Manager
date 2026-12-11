import { NextRequest, NextResponse } from 'next/server';
import { getCustomersServer, updateCustomerServer, deleteCustomerServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const actor = await getRequestActor(req);
  if (!actor) {
    return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
  }
  if (!await hasPermission(actor.role, 'customers:read')) {
    return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view customers.' }, { status: 403 });
  }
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
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'customers:update')) {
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
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'customers:delete')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete customers.' },
        { status: 403 }
      );
    }

    const ok = await deleteCustomerServer(id, actor);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Customer not found.' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { success: true },
      message: 'Customer deleted successfully.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
