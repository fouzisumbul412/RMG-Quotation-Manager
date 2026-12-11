import { NextRequest, NextResponse } from 'next/server';
import { getUserByIdServer, updateUserServer, deleteUserServer, getRequestActor, hasPermission } from '@/lib/serverDb';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const actor = await getRequestActor(req);
  if (!actor) {
    return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
  }
  if (!await hasPermission(actor.role, 'users:manage')) {
    return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view users.' }, { status: 403 });
  }
  const { id } = await props.params;
  const user = await getUserByIdServer(id);

  if (!user) {
    return NextResponse.json({ success: false, error: 'User not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: user });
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

    if (!await hasPermission(actor.role, 'users:manage')) {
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

    if (!await hasPermission(actor.role, 'users:manage')) {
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
    return NextResponse.json({
      success: true,
      data: { success: true },
      message: 'User deleted successfully.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
