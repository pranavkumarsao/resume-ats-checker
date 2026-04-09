'use client';

import { useState } from 'react';
import { ResumeAnalysis, CategoryScore, ParameterScore } from '@/lib/types';

interface Props {
  analysis: ResumeAnalysis;
}

const categoryOrder = ['format', 'structure', 'content', 'keywords', 'readability', 'jd-match'] as const;

const categoryLabels: Record<string, string> = {
  format: 'Format Compatibility',
  structure: 'Content Structure',
  content: 'Content Quality',
  keywords: 'Keyword Optimization',
  readability: 'Readability & Language',
  'jd-match': 'Job Description Match',
};

export default function DetailedAnalysis({ analysis }: Props) {
  const [openCategory, setOpenCategory] = useState<string | null>('format');

  const categorized = categoryOrder
    .map((cat) => ({
      key: cat,
      label: categoryLabels[cat],
      category: analysis.categories.find((c) => c.category === cat),
      params: analysis.parameters.filter((p) => p.category === cat),
    }))
    .filter((g) => g.params.length > 0);

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-gray-900">Detailed Parameter Analysis</h3>
      <p className="text-sm text-gray-500">
        Each parameter is scored individually to show exactly where your resume excels and where it needs work.
      </p>

      <div className="space-y-2 mt-4">
        {categorized.map(({ key, label, category, params }) => {
          const isOpen = openCategory === key;
          const score = category?.score ?? 0;
          const scoreColor = score >= 75 ? 'text-green-600' : score >= 50 ? 'text-amber-600' : 'text-red-600';

          return (
            <div key={key} className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenCategory(isOpen ? null : key)}
                className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className={`text-xl font-bold tabular-nums ${scoreColor}`}>
                    {score}%
                  </span>
                  <span className="text-sm font-medium text-gray-900">{label}</span>
                  <span className="text-xs text-gray-400">
                    {params.filter((p) => p.status === 'pass').length}/{params.length} passed
                  </span>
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
                  className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {isOpen && (
                <div className="border-t border-gray-100">
                  {params.map((param, idx) => (
                    <ParameterRow key={idx} param={param} isLast={idx === params.length - 1} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ParameterRow({ param, isLast }: { param: ParameterScore; isLast: boolean }) {
  const [showDetails, setShowDetails] = useState(false);

  const statusConfig = {
    pass: { icon: '✓', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
    warning: { icon: '!', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
    fail: { icon: '✕', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  };

  const s = statusConfig[param.status];

  return (
    <div className={`${!isLast ? 'border-b border-gray-50' : ''}`}>
      <button
        onClick={() => setShowDetails(!showDetails)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50/30 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className={`w-6 h-6 rounded-full ${s.bg} ${s.color} ${s.border} border flex items-center justify-center text-xs font-bold flex-shrink-0`}>
            {s.icon}
          </span>
          <div className="min-w-0 text-left">
            <span className="text-sm font-medium text-gray-800 block">{param.name}</span>
            <span className="text-xs text-gray-500 block mt-0.5 truncate">{param.details}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-3">
          <span className={`text-sm font-semibold tabular-nums ${s.color}`}>
            {param.score}/{param.maxScore}
          </span>
          {param.suggestions.length > 0 && (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9CA3AF"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform ${showDetails ? 'rotate-180' : ''}`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          )}
        </div>
      </button>

      {showDetails && param.suggestions.length > 0 && (
        <div className="px-4 pb-3 pl-14">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs font-medium text-gray-600 mb-1.5">Suggestions</p>
            <ul className="space-y-1">
              {param.suggestions.map((sug, i) => (
                <li key={i} className="text-xs text-gray-600 flex gap-2">
                  <span className="text-primary-500 mt-0.5 flex-shrink-0">-</span>
                  <span>{sug}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
