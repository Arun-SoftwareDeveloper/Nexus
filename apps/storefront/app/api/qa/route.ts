import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase, QuestionAnswerModel } from '@nexus/db';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get('productId');

    await connectToDatabase();
    const query: Record<string, unknown> = {};
    if (productId) query.productId = productId;

    const qas = await QuestionAnswerModel.find(query).sort({ createdAt: -1 }).limit(30).lean();

    return NextResponse.json({
      success: true,
      data: qas,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'QA_FETCH_FAILED', message: error.message },
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { productId, askedBy, question } = await req.json();

    if (!productId || !askedBy || !question) {
      return NextResponse.json({
        success: false,
        error: { code: 'INVALID_INPUT', message: 'Product ID, name, and question are required' },
      }, { status: 400 });
    }

    await connectToDatabase();
    const qa = await QuestionAnswerModel.create({
      productId,
      askedBy,
      question,
      status: 'pending',
    });

    return NextResponse.json({
      success: true,
      data: qa,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: { code: 'QA_CREATE_FAILED', message: error.message },
    }, { status: 400 });
  }
}
