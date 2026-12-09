import { NextRequest, NextResponse } from 'next/server';
import { OnboardingService } from '@nexus/services';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const audience = (searchParams.get('audience') as any) || 'CUSTOMER';
    const moduleName = (searchParams.get('module') as any) || undefined;

    const tutorials = await OnboardingService.getTutorials({ audience, module: moduleName });
    const helpArticles = OnboardingService.getHelpArticles();

    return NextResponse.json({
      success: true,
      tutorials,
      helpArticles,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
