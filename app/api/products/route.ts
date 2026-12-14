import { NextRequest, NextResponse } from 'next/server';
import { getProductsServer, createProductServer, getRequestActor, hasPermission, DuplicateProductCodeError } from '@/lib/serverDb';

export async function GET(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (!await hasPermission(actor.role, 'products:read')) {
      return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view products.' }, { status: 403 });
    }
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
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'products:create')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to create products.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const product = await createProductServer(body, actor);
    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch (err: any) {
    if (err instanceof DuplicateProductCodeError) {
      return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
