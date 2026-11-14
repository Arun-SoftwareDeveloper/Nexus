import { NextRequest, NextResponse } from 'next/server';
import { ApprovalWorkflowService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status') || undefined;
    const type = searchParams.get('type') || undefined;

    const data = await ApprovalWorkflowService.listRequests(status, type);

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { requestedBy, requestType, entityReference, currentValue, proposedValue, reason, assignedApproverRole } = body;

    if (!requestedBy || !requestType || !entityReference || !proposedValue || !reason) {
      return NextResponse.json(
        { success: false, error: 'Missing required approval fields.' },
        { status: 400 }
      );
    }

    const request = await ApprovalWorkflowService.createRequest({
      requestedBy,
      requestType,
      entityReference,
      currentValue,
      proposedValue,
      reason,
      assignedApproverRole,
    });

    return NextResponse.json({
      success: true,
      data: request,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
