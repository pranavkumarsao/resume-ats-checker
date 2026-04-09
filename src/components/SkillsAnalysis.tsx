'use client';

import { useState } from 'react';
import { SkillsAnalysis as SkillsAnalysisType } from '@/lib/types';

interface Props {
  analysis: SkillsAnalysisType;
}

export default function SkillsAnalysis({ analysis }: Props) {
  const [showMissing, setShowMissing] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Skills Deep Dive</h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Breakdown of skills detected in your resume against industry databases
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-green-50/50 border border-green-100 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-green-700">{analysis.foundHardSkills.length}</p>
          <p className="text-xs text-green-600 mt-0.5">Hard Skills</p>
        </div>
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-700">{analysis.foundSoftSkills.length}</p>
          <p className="text-xs text-blue-600 mt-0.5">Soft Skills</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
          <p className="text-2xl font-bold text-gray-700">{analysis.totalSkillsInResume}</p>
          <p className="text-xs text-gray-500 mt-0.5">Total Listed</p>
        </div>
      </div>

      {/* Skills by category */}
      {analysis.skillsByCategory.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-800">Skills by Category</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {analysis.skillsByCategory.map((cat) => {
              const found = cat.skills.filter((s) => s.found).length;
              const total = cat.skills.length;
              const pct = Math.round((found / total) * 100);
              return (
                <div key={cat.name} className="border border-gray-200 rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-gray-800">{cat.name}</span>
                    <span className="text-xs text-gray-500">{found}/{total}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: pct >= 60 ? '#16A34A' : pct >= 30 ? '#D97706' : '#DC2626',
                      }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {cat.skills.map((skill, i) => (
                      <span
                        key={i}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                          skill.found
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-gray-50 text-gray-400 border border-gray-200'
                        }`}
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Found hard skills */}
      {analysis.foundHardSkills.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Hard Skills Found</h4>
          <div className="flex flex-wrap gap-1.5">
            {analysis.foundHardSkills.map((skill, i) => (
              <span key={i} className="px-2 py-0.5 text-xs bg-green-50 text-green-700 rounded-md border border-green-100">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Found soft skills */}
      {analysis.foundSoftSkills.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Soft Skills Found</h4>
          <div className="flex flex-wrap gap-1.5">
            {analysis.foundSoftSkills.map((skill, i) => (
              <span key={i} className="px-2 py-0.5 text-xs bg-blue-50 text-blue-700 rounded-md border border-blue-100">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Missing common skills */}
      {analysis.missingCommonSkills.length > 0 && (
        <div>
          <button
            onClick={() => setShowMissing(!showMissing)}
            className="flex items-center gap-2 text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2 hover:text-gray-900"
          >
            Common Skills Not Found ({analysis.missingCommonSkills.length})
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${showMissing ? 'rotate-180' : ''}`}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {showMissing && (
            <div className="flex flex-wrap gap-1.5">
              {analysis.missingCommonSkills.slice(0, 30).map((skill, i) => (
                <span key={i} className="px-2 py-0.5 text-xs bg-gray-50 text-gray-400 rounded-md border border-gray-200">
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
