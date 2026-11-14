import { NextRequest, NextResponse } from 'next/server';
import { ApprovalWorkflowService } from '@nexus/services';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const request = await ApprovalWorkflowService.getRequestById(id);

    if (!request) {
      return NextResponse.json({ success: false, error: 'Approval request not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: request,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { decision, approver, comments } = body;

    if (!decision || !['APPROVED', 'REJECTED'].includes(decision)) {
      return NextResponse.json(
        { success: false, error: 'Decision must be either APPROVED or REJECTED.' },
        { status: 400 }
      );
    }

    if (!approver || !approver.id || !approver.email) {
      return NextResponse.json(
        { success: false, error: 'Approver context (id, email, role) is required.' },
        { status: 400 }
      );
    }

    const reviewed = await ApprovalWorkflowService.reviewRequest({
      requestId: id,
      decision,
      approver,
      comments,
    });

    return NextResponse.json({
      success: true,
      data: reviewed,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: error.message?.includes('Violation') || error.message?.includes('Unauthorized') ? 403 : 400 }
    );
  }
}
