import { NextRequest, NextResponse } from 'next/server';
import { getRequestActor, hasPermission, reserveNextQuotationNumber } from '@/lib/serverDb';

export async function POST(req: NextRequest) {
  try {
    const actor = await getRequestActor(req);
    if (!actor) {
      return NextResponse.json({ success: false, error: 'Authentication required.' }, { status: 401 });
    }
    if (!await hasPermission(actor.role, 'quotations:create')) {
      return NextResponse.json(
        { success: false, error: 'Forbidden: Insufficient permissions to create quotations.' },
        { status: 403 }
      );
    }

    const quotationNumber = await reserveNextQuotationNumber();
    return NextResponse.json({ success: true, data: { quotationNumber } });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unable to reserve a quotation number.' },
      { status: 500 }
    );
  }
}
