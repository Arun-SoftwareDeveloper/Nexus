import type { Metadata } from 'next';
import './globals.css';
import { AiShoppingAssistant } from '../components/ai/AiShoppingAssistant';
import PushPermissionPrompt from '../components/notifications/PushPermissionPrompt';

export const metadata: Metadata = {
  title: 'NEXUS — Premium Fashion & Lifestyle',
  description: 'Refined menswear, womenswear, and curated luxury accessories crafted for modern life.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,600;0,700;1,600&display=swap"
          rel="stylesheet"
        />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className="min-h-screen flex flex-col bg-[#FAFAF8] text-[#1A1A1A]">
        {children}
        <AiShoppingAssistant />
        <PushPermissionPrompt />
      </body>
    </html>
  );
}
