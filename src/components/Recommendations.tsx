'use client';

import { useState } from 'react';
import { ResumeAnalysis, Recommendation } from '@/lib/types';

interface Props {
  analysis: ResumeAnalysis;
}

const impactConfig = {
  critical: { label: 'Critical', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500' },
  high: { label: 'High Impact', color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200', dot: 'bg-orange-500' },
  medium: { label: 'Medium', color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-amber-200', dot: 'bg-amber-500' },
  low: { label: 'Low', color: 'text-blue-700', bg: 'bg-blue-50', border: 'border-blue-200', dot: 'bg-blue-400' },
};

export default function Recommendations({ analysis }: Props) {
  const [filter, setFilter] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');

  if (analysis.recommendations.length === 0 && analysis.topIssues.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
          <h3 className="text-base font-semibold text-green-800">Excellent Resume</h3>
        </div>
        <p className="text-sm text-green-700">
          Your resume is well-optimized for ATS systems. No critical improvements needed.
        </p>
      </div>
    );
  }

  const recs = analysis.recommendations;
  const critical = recs.filter((r) => r.impact === 'critical');
  const high = recs.filter((r) => r.impact === 'high');
  const medium = recs.filter((r) => r.impact === 'medium');
  const low = recs.filter((r) => r.impact === 'low');

  const filtered = filter === 'all' ? recs : recs.filter((r) => r.impact === filter);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Improvement Recommendations</h3>
        <p className="text-sm text-gray-500 mt-0.5">
          Prioritized by impact on your ATS score. Fix critical issues first.
        </p>
      </div>

      {/* Impact summary */}
      <div className="flex flex-wrap gap-2">
        <FilterButton label="All" count={recs.length} active={filter === 'all'} onClick={() => setFilter('all')} />
        {critical.length > 0 && <FilterButton label="Critical" count={critical.length} active={filter === 'critical'} onClick={() => setFilter('critical')} color="red" />}
        {high.length > 0 && <FilterButton label="High" count={high.length} active={filter === 'high'} onClick={() => setFilter('high')} color="orange" />}
        {medium.length > 0 && <FilterButton label="Medium" count={medium.length} active={filter === 'medium'} onClick={() => setFilter('medium')} color="amber" />}
        {low.length > 0 && <FilterButton label="Low" count={low.length} active={filter === 'low'} onClick={() => setFilter('low')} color="blue" />}
      </div>

      {/* Recommendations list */}
      <div className="space-y-2">
        {filtered.map((rec, i) => (
          <RecCard key={i} rec={rec} />
        ))}
      </div>

      {/* Quick stats */}
      <div className="bg-gray-50/80 rounded-xl p-5">
        <h4 className="text-sm font-semibold text-gray-900 mb-3">Resume Quick Stats</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Stat label="Word Count" value={analysis.parsedSections.wordCount.toString()} />
          <Stat label="Skills Found" value={analysis.parsedSections.skills.length.toString()} />
          <Stat label="Experience Entries" value={analysis.parsedSections.experience.length.toString()} />
          <Stat label="Education Entries" value={analysis.parsedSections.education.length.toString()} />
        </div>
      </div>
    </div>
  );
}

function RecCard({ rec }: { rec: Recommendation }) {
  const [expanded, setExpanded] = useState(false);
  const config = impactConfig[rec.impact];

  return (
    <div className={`${config.bg} border ${config.border} rounded-xl overflow-hidden`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-start gap-3 p-3.5 text-left"
      >
        <span className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${config.dot}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${config.color}`}>{config.label}</span>
            <span className="text-[10px] text-gray-400">{rec.category}</span>
          </div>
          <p className="text-sm text-gray-800">{rec.text}</p>
        </div>
        {rec.example && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`flex-shrink-0 mt-1 transition-transform ${expanded ? 'rotate-180' : ''}`}>
            <polyline points="6 9 12 15 18 9" />
          </svg>
        )}
      </button>
      {expanded && rec.example && (
        <div className="px-3.5 pb-3.5 pt-0 pl-9">
          <div className="bg-white/60 rounded-lg p-3 border border-gray-200/50">
            <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">Example</p>
            <p className="text-xs text-gray-700">{rec.example}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterButton({ label, count, active, onClick, color }: {
  label: string; count: number; active: boolean; onClick: () => void; color?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
        active
          ? 'bg-gray-900 text-white border-gray-900'
          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
      }`}
    >
      {label} ({count})
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xl font-bold text-gray-900">{value}</p>
      <p className="text-xs text-gray-500 mt-0.5">{label}</p>
    </div>
  );
}
