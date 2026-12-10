import { NextRequest, NextResponse } from 'next/server';
import { getUsersServer, createUserServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET() {
  try {
    const users = await getUsersServer();
    // Return sanitized users without passwords
    const sanitized = users.map(({ password, ...rest }) => rest);
    return NextResponse.json({ success: true, data: sanitized });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'users:manage')) {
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
