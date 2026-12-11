import { NextRequest, NextResponse } from 'next/server';
import { getQuotationsServer, updateQuotationServer, deleteQuotationServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const actor = await getRequestActor(req);
  if (!actor) {
    return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
  }
  if (!await hasPermission(actor.role, 'quotations:read')) {
    return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view quotations.' }, { status: 403 });
  }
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
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'quotations:update')) {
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
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'quotations:delete')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete quotations.' },
        { status: 403 }
      );
    }

    const ok = await deleteQuotationServer(id, actor);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Quotation not found.' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { success: true },
      message: 'Quotation deleted successfully.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
