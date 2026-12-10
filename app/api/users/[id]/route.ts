import { NextRequest, NextResponse } from 'next/server';
import { getUsersServer, updateUserServer, deleteUserServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;
  const users = await getUsersServer();
  const user = users.find((u) => u.id === id);

  if (!user) {
    return NextResponse.json({ success: false, error: 'User not found.' }, { status: 404 });
  }
  const { password, ...sanitized } = user;
  return NextResponse.json({ success: true, data: sanitized });
}

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'users:manage')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to edit staff users.' },
        { status: 403 }
      );
    }

    const updates = await req.json();
    const updated = await updateUserServer(id, updates, actor);

    if (!updated) {
      return NextResponse.json({ success: false, error: 'User not found.' }, { status: 404 });
    }
    const { password, ...sanitized } = updated;
    return NextResponse.json({ success: true, data: sanitized });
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

    if (!checkPermission(actor.role, 'users:manage')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete users.' },
        { status: 403 }
      );
    }

    const ok = await deleteUserServer(id, actor);
    if (!ok) {
      return NextResponse.json(
        { success: false, error: 'User cannot be deleted (either not found or is Super Admin).' },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: true, message: 'User deleted successfully.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
