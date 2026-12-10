import { NextRequest, NextResponse } from 'next/server';
import { getQuotationsServer, updateQuotationServer, deleteQuotationServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;
  const quotations = await getQuotationsServer();
  const quotation = quotations.find((q) => q.id === id);

  if (!quotation) {
    return NextResponse.json({ success: false, error: 'Quotation not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: quotation });
}

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'quotations:update')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to edit quotations.' },
        { status: 403 }
      );
    }

    const updates = await req.json();
    const updated = await updateQuotationServer(id, updates, actor);

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Quotation not found.' }, { status: 404 });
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

    if (!checkPermission(actor.role, 'quotations:delete')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete quotations.' },
        { status: 403 }
      );
    }

    const ok = await deleteQuotationServer(id, actor);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Quotation not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Quotation deleted successfully.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
