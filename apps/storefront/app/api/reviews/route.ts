import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, ReviewModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    await connectToDatabase();
    const query: Record<string, unknown> = { status: 'approved' };
    if (productId) query.productId = productId;

    const reviews = await ReviewModel.find(query).sort({ createdAt: -1 }).limit(50).lean();

    return NextResponse.json({
      success: true,
      data: reviews,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'REVIEWS_FETCH_FAILED', message: error.message },
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, authorName, authorEmail, rating, title, content, mediaUrls, isVerifiedPurchase } = body;

    if (!productId || !authorName || !rating || !title || !content) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Required review fields missing' },
      }, { status: 400 });
    }

    await connectToDatabase();
    const review = await ReviewModel.create({
      productId,
      authorName,
      authorEmail,
      rating: Number(rating),
      title,
      content,
      mediaUrls: mediaUrls || [],
      isVerifiedPurchase: Boolean(isVerifiedPurchase),
      status: 'approved',
    });

    return NextResponse.json({
      success: true,
      data: review,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'REVIEW_CREATE_FAILED', message: error.message },
    }, { status: 400 });
  }
}
