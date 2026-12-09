'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function ResetPasswordRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    if (token) {
      router.replace(`/reset-password?token=${encodeURIComponent(token)}`);
    } else {
      router.replace('/reset-password');
    }
  }, [router, searchParams]);

  return null;
}

export default function AuthResetPasswordRedirect() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordRedirectContent />
    </Suspense>
  );
}
