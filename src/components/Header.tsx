'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-gray-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight text-gray-900">
            ATS Score Checker
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/how-it-works"
            className="text-sm text-gray-500 hover:text-primary-800 transition-colors"
          >
            How It Works
          </Link>
          <span className="text-xs text-gray-300 hidden sm:block">|</span>
          <span className="text-xs text-gray-400 hidden sm:block">
            30+ ATS systems
          </span>
        </div>
      </div>
    </header>
  );
}
