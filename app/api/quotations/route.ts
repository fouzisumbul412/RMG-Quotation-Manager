import { NextRequest, NextResponse } from 'next/server';
import { getQuotationsServer, createQuotationServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (!await hasPermission(actor.role, 'quotations:read')) {
      return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view quotations.' }, { status: 403 });
    }
    const quotations = await getQuotationsServer();
    return NextResponse.json({ success: true, data: quotations });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'quotations:create')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to create quotations.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const quotation = await createQuotationServer(body, actor);
    return NextResponse.json({ success: true, data: quotation }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
