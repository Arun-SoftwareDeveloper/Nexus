'use client';

import React from 'react';
import { AdminShell } from '@/components/AdminShell';
import { DemoTriggerStudio } from '@/components/DemoTriggerStudio';

export default function LiveDemoTriggerPage() {
  return (
    <AdminShell
      title="Recruiter & Live Demo Trigger"
      subtitle="Dedicated sandbox to demonstrate AI-recommended multi-channel Email, SMS, WhatsApp, and Push dispatches to up to 5 recipients."
    >
      <DemoTriggerStudio />
    </AdminShell>
  );
}
