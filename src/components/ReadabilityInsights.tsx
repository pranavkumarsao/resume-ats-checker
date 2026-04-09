'use client';

import { ReadabilityStats } from '@/lib/types';

interface Props {
  stats: ReadabilityStats;
}

export default function ReadabilityInsights({ stats }: Props) {
  const levelColor = stats.readingLevel === 'Easy' ? '#16A34A' : stats.readingLevel === 'Moderate' ? '#D97706' : '#DC2626';

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-gray-900">Readability Analysis</h3>
        <p className="text-sm text-gray-500 mt-0.5">How easily ATS natural language processing can understand your resume</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label="Reading Level"
          value={stats.readingLevel}
          color={levelColor}
          sub="Ideal: Easy to Moderate"
        />
        <StatCard
          label="Avg Sentence"
          value={`${stats.avgSentenceLength} words`}
          color={stats.avgSentenceLength <= 25 ? '#16A34A' : stats.avgSentenceLength <= 35 ? '#D97706' : '#DC2626'}
          sub="Ideal: 15-25 words"
        />
        <StatCard
          label="Passive Voice"
          value={stats.passiveVoiceCount.toString()}
          color={stats.passiveVoiceCount <= 2 ? '#16A34A' : stats.passiveVoiceCount <= 5 ? '#D97706' : '#DC2626'}
          sub="Ideal: 0-2 instances"
        />
        <StatCard
          label="Long Sentences"
          value={stats.longSentences.toString()}
          color={stats.longSentences <= 2 ? '#16A34A' : stats.longSentences <= 5 ? '#D97706' : '#DC2626'}
          sub="Sentences >30 words"
        />
      </div>

      {/* Verb tense issues */}
      {stats.verbTenseIssues.length > 0 && (
        <div className="border border-amber-100 bg-amber-50/30 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-amber-800 uppercase tracking-wider mb-2">
            Verb Tense Issues ({stats.verbTenseIssues.length})
          </h4>
          <div className="space-y-1.5">
            {stats.verbTenseIssues.slice(0, 5).map((issue, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="text-amber-500 text-xs mt-0.5">-</span>
                <div>
                  <p className="text-xs text-gray-700">{issue.issue}</p>
                  <p className="text-[11px] text-gray-500 italic mt-0.5">&quot;{issue.text}&quot;</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Repetitions */}
      {stats.repetitions.length > 0 && (
        <div className="border border-gray-200 rounded-xl p-4">
          <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
            Overused Words
          </h4>
          <div className="flex flex-wrap gap-2">
            {stats.repetitions.map((rep, i) => (
              <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full text-xs border border-amber-200">
                {rep.word}
                <span className="text-amber-500 font-bold">{rep.count}x</span>
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Using the same word 5+ times can look repetitive to both ATS AI and human reviewers. Vary your vocabulary.
          </p>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color, sub }: { label: string; value: string; color: string; sub: string }) {
  return (
    <div className="border border-gray-200 rounded-xl p-3.5">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-lg font-bold" style={{ color }}>{value}</p>
      <p className="text-[10px] text-gray-400 mt-0.5">{sub}</p>
    </div>
  );
}
