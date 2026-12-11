import { NextRequest, NextResponse } from 'next/server';
import { updateRoleServer, getRequestActor, hasPermission } from '@/lib/serverDb';
import { RoleKey } from '@/lib/types';

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ key: string }> }
) {
  try {
    const { key } = await props.params;
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'roles:manage')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Super Admin can adjust role permission matrix.' },
        { status: 403 }
      );
    }

    const { permissions } = await req.json();
    const updated = await updateRoleServer(key as RoleKey, permissions, actor);

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Role not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
