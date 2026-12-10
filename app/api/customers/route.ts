import { NextRequest, NextResponse } from 'next/server';
import { getCustomersServer, createCustomerServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET() {
  try {
    const customers = await getCustomersServer();
    return NextResponse.json({ success: true, data: customers });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'customers:create')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to register customers.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const customer = await createCustomerServer(body, actor);
    return NextResponse.json({ success: true, data: customer }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
