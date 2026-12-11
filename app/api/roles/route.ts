import { NextRequest, NextResponse } from 'next/server';
import { getRequestActor, getRolesServer } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    const roles = await getRolesServer();
    return NextResponse.json({ success: true, data: roles });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
