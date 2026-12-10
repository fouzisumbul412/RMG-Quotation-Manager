import { NextRequest, NextResponse } from 'next/server';
import { getAuditLogsServer, clearAuditLogsServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'audit:read')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to view audit trail.' },
        { status: 403 }
      );
    }

    const logs = await getAuditLogsServer();
    return NextResponse.json({ success: true, data: logs });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (actor.role !== 'super_admin') {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Only Super Admin can clear audit history.' },
        { status: 403 }
      );
    }

    await clearAuditLogsServer(actor);
    return NextResponse.json({ success: true, message: 'Audit logs cleared successfully.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
