import { NextRequest, NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({
    success: true,
    data: { success: true },
    message: 'Logged out successfully.',
  });
  response.cookies.delete('rmg_session_token');
  return response;
}
