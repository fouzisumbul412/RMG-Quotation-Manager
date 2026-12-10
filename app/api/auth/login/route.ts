import { NextRequest, NextResponse } from 'next/server';
import { authenticate } from '@/lib/serverDb';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const result = await authenticate(email, password);
    if (!result) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password. Please verify credentials.' },
        { status: 401 }
      );
    }

    // Set auth cookie for seamless browser sessions
    const response = NextResponse.json({
      success: true,
      user: result.user,
      token: result.token,
    });

    response.cookies.set('rmg_session_token', result.token, {
      path: '/',
      httpOnly: false, // accessible to client for offline sync
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Authentication error.' },
      { status: 500 }
    );
  }
}
