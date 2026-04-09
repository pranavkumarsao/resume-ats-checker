import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ATS Score Checker — Resume ATS Compatibility Analysis',
  description: 'Check your resume against 30+ Applicant Tracking Systems. Get detailed ATS compatibility scores, keyword analysis, and actionable recommendations.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-white text-gray-900 antialiased">{children}</body>
    </html>
  );
}
