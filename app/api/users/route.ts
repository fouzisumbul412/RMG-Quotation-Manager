import { NextRequest, NextResponse } from 'next/server';
import { getUsersServer, createUserServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (!await hasPermission(actor.role, 'users:manage')) {
      return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view users.' }, { status: 403 });
    }
    const users = await getUsersServer();
    return NextResponse.json({ success: true, data: users });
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

    if (!await hasPermission(actor.role, 'users:manage')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to create users.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const newUser = await createUserServer(body, actor);
    const { password, ...sanitized } = newUser;
    return NextResponse.json({ success: true, data: sanitized }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
