'use client';

import { useState } from 'react';
import { ParsedSections } from '@/lib/types';

interface Props {
  parsed: ParsedSections;
}

export default function ParsedPreview({ parsed }: Props) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          </div>
          <div className="text-left">
            <span className="text-sm font-semibold text-gray-900">What the ATS Sees</span>
            <span className="block text-xs text-gray-500 mt-0.5">View the raw text extracted from your resume</span>
          </div>
        </div>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${isOpen ? 'rotate-180' : ''}`}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {isOpen && (
        <div className="border-t border-gray-100 px-5 py-4 space-y-4">
          {/* Quick stats */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            <StatPill label="Words" value={parsed.wordCount} />
            <StatPill label="Lines" value={parsed.lineCount} />
            <StatPill label="Skills" value={parsed.skills.length} />
            <StatPill label="Jobs" value={parsed.experience.length} />
            <StatPill label="Education" value={parsed.education.length} />
            <StatPill label="Certs" value={parsed.certifications.length} />
          </div>

          {/* Contact info */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Contact Information Detected</h4>
            <div className="flex flex-wrap gap-2">
              <DetectionBadge label="Name" found={parsed.contactInfo.hasName} />
              <DetectionBadge label="Email" found={parsed.contactInfo.hasEmail} />
              <DetectionBadge label="Phone" found={parsed.contactInfo.hasPhone} />
              <DetectionBadge label="Location" found={parsed.contactInfo.hasLocation} />
              <DetectionBadge label="LinkedIn" found={parsed.contactInfo.hasLinkedIn} />
              <DetectionBadge label="Portfolio" found={parsed.contactInfo.hasPortfolio} />
            </div>
          </div>

          {/* Sections detected */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Sections Detected</h4>
            <div className="flex flex-wrap gap-2">
              <DetectionBadge label="Summary" found={!!parsed.summary} />
              <DetectionBadge label="Experience" found={parsed.experience.length > 0} />
              <DetectionBadge label="Education" found={parsed.education.length > 0} />
              <DetectionBadge label="Skills" found={parsed.skills.length > 0} />
              <DetectionBadge label="Certifications" found={parsed.certifications.length > 0} />
            </div>
          </div>

          {/* Skills found */}
          {parsed.skills.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Skills Extracted ({parsed.skills.length})</h4>
              <div className="flex flex-wrap gap-1.5">
                {parsed.skills.slice(0, 30).map((skill, i) => (
                  <span key={i} className="px-2 py-0.5 text-xs bg-primary-50 text-primary-700 rounded-md border border-primary-100">
                    {skill}
                  </span>
                ))}
                {parsed.skills.length > 30 && (
                  <span className="px-2 py-0.5 text-xs text-gray-400">+{parsed.skills.length - 30} more</span>
                )}
              </div>
            </div>
          )}

          {/* Raw text preview */}
          <div>
            <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Raw Extracted Text</h4>
            <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
              <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
                {parsed.rawText.substring(0, 3000)}
                {parsed.rawText.length > 3000 && '\n\n... (truncated)'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-gray-50 rounded-lg px-3 py-2 text-center">
      <p className="text-base font-bold text-gray-900">{value}</p>
      <p className="text-[10px] text-gray-500 uppercase tracking-wider">{label}</p>
    </div>
  );
}

function DetectionBadge({ label, found }: { label: string; found: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${
      found
        ? 'bg-green-50 text-green-700 border-green-200'
        : 'bg-red-50 text-red-600 border-red-200'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${found ? 'bg-green-500' : 'bg-red-400'}`} />
      {label}
    </span>
  );
}
