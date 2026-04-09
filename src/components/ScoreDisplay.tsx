'use client';

import { ResumeAnalysis, CategoryScore } from '@/lib/types';
import { useEffect, useState } from 'react';

interface Props {
  analysis: ResumeAnalysis;
}

export default function ScoreDisplay({ analysis }: Props) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const statusConfig = {
    'likely-pass': { label: 'Likely to Pass', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
    'borderline': { label: 'Borderline', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
    'likely-fail': { label: 'Needs Improvement', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
  };

  const status = statusConfig[analysis.passStatus];
  const scoreColor = analysis.overallScore >= 75 ? '#16A34A' : analysis.overallScore >= 50 ? '#D97706' : '#DC2626';

  return (
    <div className="space-y-6">
      {/* Overall Score */}
      <div className="bg-gray-50/80 rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
          {/* Score Ring */}
          <div className="relative w-36 h-36 sm:w-40 sm:h-40 flex-shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60" cy="60" r="52"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="8"
              />
              <circle
                cx="60" cy="60" r="52"
                fill="none"
                stroke={scoreColor}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 52}`}
                strokeDashoffset={animated ? `${2 * Math.PI * 52 * (1 - analysis.overallScore / 100)}` : `${2 * Math.PI * 52}`}
                className="score-ring"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl sm:text-4xl font-bold" style={{ color: scoreColor }}>
                {analysis.overallScore}
              </span>
              <span className="text-xs text-gray-400 mt-0.5">out of 100</span>
            </div>
          </div>

          {/* Status & Summary */}
          <div className="flex-1 text-center sm:text-left">
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color} ${status.border} border`}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: scoreColor }} />
              {status.label}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mt-3">
              ATS Score for {analysis.selectedATS}
            </h3>
            <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
              {analysis.summary}
            </p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {analysis.categories
          .filter((c) => c.category !== 'jd-match')
          .map((cat) => (
            <CategoryCard key={cat.category} category={cat} animated={animated} />
          ))}
      </div>

      {/* JD Match Score */}
      {analysis.jdMatch && (
        <JDMatchCard analysis={analysis} animated={animated} />
      )}
    </div>
  );
}

function CategoryCard({ category, animated }: { category: CategoryScore; animated: boolean }) {
  const scoreColor = category.score >= 75 ? '#16A34A' : category.score >= 50 ? '#D97706' : '#DC2626';
  const bgColor = category.score >= 75 ? 'bg-green-50' : category.score >= 50 ? 'bg-amber-50' : 'bg-red-50';

  const categoryIcons: Record<string, JSX.Element> = {
    format: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </svg>
    ),
    structure: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <line x1="3" y1="6" x2="3.01" y2="6" />
        <line x1="3" y1="12" x2="3.01" y2="12" />
        <line x1="3" y1="18" x2="3.01" y2="18" />
      </svg>
    ),
    content: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
    keywords: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    readability: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  };

  return (
    <div className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-colors">
      <div className="flex items-center gap-2 text-gray-500 mb-3">
        {categoryIcons[category.category]}
        <span className="text-xs font-medium uppercase tracking-wider">{category.label}</span>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold" style={{ color: scoreColor }}>
          {category.score}%
        </span>
      </div>
      <div className="mt-2.5 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{
            width: animated ? `${category.score}%` : '0%',
            backgroundColor: scoreColor,
          }}
        />
      </div>
    </div>
  );
}

function JDMatchCard({ analysis, animated }: { analysis: ResumeAnalysis; animated: boolean }) {
  const jd = analysis.jdMatch!;
  const scoreColor = jd.overallMatch >= 70 ? '#16A34A' : jd.overallMatch >= 50 ? '#D97706' : '#DC2626';

  const metrics = [
    { label: 'Hard Skills', value: jd.hardSkillsMatch },
    { label: 'Soft Skills', value: jd.softSkillsMatch },
    { label: 'Title Match', value: jd.titleAlignment },
    { label: 'Experience', value: jd.experienceMatch },
    { label: 'Education', value: jd.educationMatch },
  ];

  return (
    <div className="border border-gray-200 rounded-xl p-5 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">Job Description Match</h3>
        <span className="text-2xl font-bold" style={{ color: scoreColor }}>
          {jd.overallMatch}%
        </span>
      </div>

      <div className="space-y-3">
        {metrics.map((m) => {
          const c = m.value >= 70 ? '#16A34A' : m.value >= 50 ? '#D97706' : '#DC2626';
          return (
            <div key={m.label}>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-gray-600">{m.label}</span>
                <span className="font-medium" style={{ color: c }}>{m.value}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: animated ? `${m.value}%` : '0%',
                    backgroundColor: c,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {jd.missingKeywords.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs font-medium text-gray-700 mb-2">Missing Keywords</p>
          <div className="flex flex-wrap gap-1.5">
            {jd.missingKeywords.slice(0, 12).map((kw, i) => (
              <span
                key={i}
                className="px-2 py-0.5 text-xs bg-red-50 text-red-600 rounded-md border border-red-100"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {jd.matchedKeywords.length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-medium text-gray-700 mb-2">Matched Keywords</p>
          <div className="flex flex-wrap gap-1.5">
            {jd.matchedKeywords.slice(0, 12).map((kw, i) => (
              <span
                key={i}
                className="px-2 py-0.5 text-xs bg-green-50 text-green-600 rounded-md border border-green-100"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
