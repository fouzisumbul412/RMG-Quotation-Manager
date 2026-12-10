import { NextRequest, NextResponse } from 'next/server';
import { getUserFromToken, getRolesServer } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
  const user = getUserFromToken(authHeader);
  const roles = await getRolesServer();
  const currentRole = roles.find((r) => r.key === user.role);

  return NextResponse.json({
    success: true,
    user,
    permissions: currentRole?.permissions || {},
  });
}
