'use client';

import { useState } from 'react';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export default function JobDescriptionInput({ value, onChange }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="9" y1="21" x2="9" y2="9" />
          </svg>
          <span className="text-sm font-medium text-gray-700">
            Job Description
          </span>
          <span className="text-xs text-gray-400">(Optional)</span>
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#9CA3AF"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste the job description here to check how well your resume matches the specific role..."
            className="w-full h-36 sm:h-40 px-3 py-2.5 text-sm border border-gray-200 rounded-lg resize-none focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-100 placeholder:text-gray-400"
          />
          <p className="text-xs text-gray-400 mt-1.5">
            Adding a job description enables keyword matching analysis and tailored recommendations
          </p>
        </div>
      )}
    </div>
  );
}
