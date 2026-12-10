import { NextRequest, NextResponse } from 'next/server';
import { getProductsServer, updateProductServer, deleteProductServer, getUserFromToken } from '@/lib/serverDb';
import { checkPermission } from '@/lib/rbac';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;
  const products = await getProductsServer();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return NextResponse.json({ success: false, error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: product });
}

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'products:update')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to edit products.' },
        { status: 403 }
      );
    }

    const updates = await req.json();
    const updated = await updateProductServer(id, updates, actor);

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Product not found.' }, { status: 404 });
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
    const authHeader = req.headers.get('authorization') || req.cookies.get('rmg_session_token')?.value;
    const actor = getUserFromToken(authHeader);

    if (!checkPermission(actor.role, 'products:delete')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete products.' },
        { status: 403 }
      );
    }

    const ok = await deleteProductServer(id, actor);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
