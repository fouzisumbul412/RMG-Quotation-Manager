import { NextRequest, NextResponse } from 'next/server';
import { getQuotationsServer, createQuotationServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET() {
  try {
    const quotations = await getQuotationsServer();
    return NextResponse.json({ success: true, data: quotations });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'quotations:create')) {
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
