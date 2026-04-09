'use client';

import { useState } from 'react';
import { ExperienceDeepDive } from '@/lib/types';

interface Props {
  entries: ExperienceDeepDive[];
}

export default function ExperienceAnalysis({ entries }: Props) {
  if (entries.length === 0) return null;

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Experience Deep Dive</h3>
        <p className="text-sm text-gray-500 mt-0.5">Individual analysis of each role on your resume</p>
      </div>

      <div className="space-y-3">
        {entries.map((entry, idx) => (
          <ExperienceCard key={idx} entry={entry} index={idx} />
        ))}
      </div>
    </div>
  );
}

function ExperienceCard({ entry, index }: { entry: ExperienceDeepDive; index: number }) {
  const [isOpen, setIsOpen] = useState(index === 0);

  const scoreColor = entry.overallScore >= 75 ? '#16A34A' : entry.overallScore >= 50 ? '#D97706' : '#DC2626';
  const passedChecks = entry.checks.filter((c) => c.passed).length;
  const totalChecks = entry.checks.length;

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${scoreColor}15` }}>
            <span className="text-sm font-bold" style={{ color: scoreColor }}>{entry.overallScore}</span>
          </div>
          <div className="min-w-0 text-left">
            <p className="text-sm font-medium text-gray-900 truncate">{entry.title || `Role ${index + 1}`}</p>
            <p className="text-xs text-gray-500 mt-0.5 truncate">
              {entry.company}{entry.dateRange ? ` \u00B7 ${entry.dateRange}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 ml-3">
          <span className="text-xs text-gray-500">{passedChecks}/{totalChecks} checks</span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="border-t border-gray-100 px-4 py-4 space-y-4">
          {/* Checks grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {entry.checks.map((check, i) => (
              <div key={i} className="flex items-start gap-2 py-1.5">
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0 mt-0.5 ${
                  check.passed
                    ? 'bg-green-50 text-green-600 border border-green-200'
                    : 'bg-red-50 text-red-600 border border-red-200'
                }`}>
                  {check.passed ? '\u2713' : '\u2715'}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-800">{check.name}</p>
                  <p className="text-[11px] text-gray-500 mt-0.5">{check.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Rewrite suggestions */}
          {entry.rewriteSuggestions.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider">Suggested Rewrites</h4>
              {entry.rewriteSuggestions.map((rw, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-red-500 font-medium flex-shrink-0 mt-0.5">Before:</span>
                    <p className="text-xs text-gray-600 line-through">{rw.original}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-xs text-green-600 font-medium flex-shrink-0 mt-0.5">After:</span>
                    <p className="text-xs text-gray-800 font-medium">{rw.improved}</p>
                  </div>
                  <p className="text-[11px] text-gray-500 italic">{rw.reason}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
