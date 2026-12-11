import { NextRequest, NextResponse } from 'next/server';
import { getRequestActor, getRolesServer } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  const user = await getRequestActor(req);
  if (!user) {
    return NextResponse.json(
      { success: false, error: 'Authentication required.' },
      { status: 401 }
    );
  }
  const roles = await getRolesServer();
  const currentRole = roles.find((r) => r.key === user.role);

  return NextResponse.json({
    success: true,
    data: {
      user,
      permissions: currentRole?.permissions || {},
    },
  });
}
