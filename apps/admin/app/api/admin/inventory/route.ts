import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ProductModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    // Fetch products with variants having stock <= 5
    const lowStockProducts = await ProductModel.find({
      'variants.stock': { $lte: 5 },
      status: 'active',
    }).lean();

    return NextResponse.json({
      success: true,
      data: lowStockProducts,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'INVENTORY_FETCH_FAILED', message: error.message } }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { productId, sku, adjustmentQuantity, reason } = await req.json();

    if (!productId || !sku || adjustmentQuantity === undefined) {
      return NextResponse.json({ success: false, error: { code: 'INVALID_INPUT', message: 'Product ID, SKU, and adjustment quantity required' } }, { status: 400 });
    }

    await connectToDatabase();
    const product = await ProductModel.findOneAndUpdate(
      { _id: productId, 'variants.sku': sku },
      { $inc: { 'variants.$.stock': adjustmentQuantity } },
      { new: true }
    );

    return NextResponse.json({
      success: true,
      data: { message: `Stock adjusted by ${adjustmentQuantity} for SKU ${sku}`, product },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'ADJUSTMENT_FAILED', message: error.message } }, { status: 400 });
  }
}
