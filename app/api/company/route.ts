import { NextRequest, NextResponse } from 'next/server';
import { getCompanySettingsServer, updateCompanySettingsServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    const settings = await getCompanySettingsServer();
    return NextResponse.json({ success: true, data: settings });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'settings:update')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to modify company profile.' },
        { status: 403 }
      );
    }

    const updates = await req.json();
    const updated = await updateCompanySettingsServer(updates, actor);
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
