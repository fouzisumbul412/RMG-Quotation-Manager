import { NextRequest, NextResponse } from 'next/server';
import { getProductsServer, createProductServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET(req: NextRequest) {
  try {
    const products = await getProductsServer();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('q')?.toLowerCase();

    let filtered = products;
    if (search) {
      filtered = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.code.toLowerCase().includes(search) ||
          p.structure.toLowerCase().includes(search)
      );
    }

    return NextResponse.json({ success: true, data: filtered });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'products:create')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to create products.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const product = await createProductServer(body, actor);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
