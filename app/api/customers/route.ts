import { NextRequest, NextResponse } from 'next/server';
import { getCustomersServer, createCustomerServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (!await hasPermission(actor.role, 'customers:read')) {
      return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view customers.' }, { status: 403 });
    }
    const customers = await getCustomersServer();
    return NextResponse.json({ success: true, data: customers });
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

    if (!await hasPermission(actor.role, 'customers:create')) {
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
