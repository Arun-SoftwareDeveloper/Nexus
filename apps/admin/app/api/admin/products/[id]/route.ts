import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ProductModel } from '@nexus/db';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    const product = await ProductModel.findById(id).lean();
    if (!product) return NextResponse.json({ success: false, error: { code: 'NOT_FOUND', message: 'Product not found' } }, { status: 404 });
    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'SERVER_ERROR', message: error.message } }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const updates = await req.json();
    await connectToDatabase();

    const product = await ProductModel.findByIdAndUpdate(id, updates, { new: true });
    return NextResponse.json({ success: true, data: product });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'UPDATE_FAILED', message: error.message } }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectToDatabase();
    // Soft delete/archive
    const product = await ProductModel.findByIdAndUpdate(id, { status: 'archived' }, { new: true });
    return NextResponse.json({ success: true, data: { message: 'Product archived', product } });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: { code: 'ARCHIVE_FAILED', message: error.message } }, { status: 400 });
  }
}
