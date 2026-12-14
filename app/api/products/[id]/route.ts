import { NextRequest, NextResponse } from 'next/server';
import { getProductsServer, updateProductServer, deleteProductServer, getRequestActor, hasPermission, DuplicateProductCodeError } from '@/lib/serverDb';

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const actor = await getRequestActor(req);
  if (!actor) {
    return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
  }
  if (!await hasPermission(actor.role, 'products:read')) {
    return NextResponse.json({ success: false, error: 'Forbidden: Insufficient permissions to view products.' }, { status: 403 });
  }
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
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'products:update')) {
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
    if (err instanceof DuplicateProductCodeError) {
      return NextResponse.json({ success: false, error: err.message }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await props.params;
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }

    if (!await hasPermission(actor.role, 'products:delete')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to delete products.' },
        { status: 403 }
      );
    }

    const ok = await deleteProductServer(id, actor);
    if (!ok) {
      return NextResponse.json({ success: false, error: 'Product not found.' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { success: true },
      message: 'Product deleted successfully.',
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
