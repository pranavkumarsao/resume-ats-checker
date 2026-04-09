'use client';

import { ATSTip, EmploymentGap } from '@/lib/types';

interface Props {
  tips: ATSTip[];
  gaps: EmploymentGap[];
  atsName: string;
}

export default function ATSInsights({ tips, gaps, atsName }: Props) {
  if (tips.length === 0 && gaps.length === 0) return null;

  return (
    <div className="space-y-5">
      {/* ATS-specific tips */}
      {tips.length > 0 && (
        <div className="border border-primary-100 bg-primary-50/30 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-primary-100 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2FA084" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900">Tips for {atsName}</h3>
          </div>
          <div className="space-y-2.5">
            {tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <span className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center flex-shrink-0 text-[9px] font-bold ${
                  tip.importance === 'high'
                    ? 'bg-red-100 text-red-600'
                    : tip.importance === 'medium'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {tip.importance === 'high' ? '!' : tip.importance === 'medium' ? '-' : '\u00B7'}
                </span>
                <div>
                  <p className="text-sm font-medium text-gray-800">{tip.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{tip.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Employment gaps */}
      {gaps.length > 0 && (
        <div className="border border-amber-100 bg-amber-50/30 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900">Employment Gaps Detected</h3>
          </div>
          <div className="space-y-2">
            {gaps.map((gap, i) => (
              <div key={i} className={`flex items-center justify-between p-3 rounded-lg border ${
                gap.severity === 'significant'
                  ? 'bg-red-50/50 border-red-200'
                  : 'bg-amber-50/50 border-amber-200'
              }`}>
                <div className="min-w-0">
                  <p className="text-sm text-gray-800">{gap.between}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                  <span className={`text-xs font-semibold ${
                    gap.severity === 'significant' ? 'text-red-600' : 'text-amber-600'
                  }`}>
                    {gap.gapMonths} months
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                    gap.severity === 'significant'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {gap.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Gaps longer than 6 months may trigger ATS flags. Consider adding freelance work, education, or volunteer roles to cover gaps.
          </p>
        </div>
      )}
    </div>
  );
}
