import { NextResponse } from 'next/server';
import { getRolesServer } from '@/lib/serverDb';

export async function GET() {
  try {
    const roles = await getRolesServer();
    return NextResponse.json({ success: true, data: roles });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
