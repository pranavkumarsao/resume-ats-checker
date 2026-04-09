'use client';

import { useState, useEffect } from 'react';
import { AIAnalysisResult, AIModelResult, RerankSection } from '@/lib/ai-analyzer';

interface Props {
  resumeText: string;
  score: number;
  atsName: string;
  jobDescription?: string;
  resumeSections?: string[];
}

export default function AIAnalysis({ resumeText, score, atsName, jobDescription, resumeSections }: Props) {
  const [result, setResult] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [triggered, setTriggered] = useState(false);
  const [activeModel, setActiveModel] = useState<number>(0);

  const runAnalysis = async () => {
    setLoading(true);
    setError(null);
    setTriggered(true);

    try {
      const res = await fetch('/api/ai-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText,
          score,
          atsName,
          jobDescription,
          resumeSections,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'AI analysis failed');
      }

      const data: AIAnalysisResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  // Trigger button (not auto)
  if (!triggered) {
    return (
      <div className="bg-gradient-to-br from-primary-800 to-primary-600 rounded-2xl p-8 sm:p-10 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-white/15 flex items-center justify-center mb-5">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">AI Deep Analysis</h3>
        <p className="text-sm text-primary-100 mb-2 max-w-md mx-auto leading-relaxed">
          Get expert-level feedback from 5 AI models analyzing your resume simultaneously.
          Resume quality, skills gaps, career insights, and specific bullet rewrites.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mb-6 mt-4">
          <ModelBadge label="Gemma 4 31B" desc="Quality" />
          <ModelBadge label="Nemotron 120B" desc="Skills" />
          <ModelBadge label="GPT-OSS 120B" desc="Rewrites" />
          <ModelBadge label="Cohere Rerank" desc="JD Match" />
        </div>
        <button
          onClick={runAnalysis}
          className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-primary-800 rounded-xl text-sm font-bold hover:bg-primary-50 transition-colors shadow-lg"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          Run AI Analysis
        </button>
        <p className="text-[11px] text-primary-200 mt-4">Takes 30-90 seconds. All models run in parallel.</p>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="border border-primary-200 bg-primary-50/20 rounded-2xl p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="relative w-14 h-14">
            <svg className="animate-spin w-14 h-14" viewBox="0 0 24 24">
              <circle className="opacity-20" cx="12" cy="12" r="10" stroke="#2FA084" strokeWidth="3" fill="none" />
              <path className="opacity-80" fill="#2FA084" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        </div>
        <h3 className="text-base font-semibold text-gray-900 mb-1">Analyzing with 5 AI Models...</h3>
        <p className="text-sm text-gray-500 mb-4">This may take 30-90 seconds as we consult multiple AI models in parallel.</p>
        <div className="max-w-sm mx-auto space-y-2">
          <ModelLoadingRow label="Gemma 4 31B" desc="Resume quality assessment" />
          <ModelLoadingRow label="Nemotron 120B" desc="Skills & career analysis" />
          <ModelLoadingRow label="GPT-OSS 120B" desc="Actionable rewrites" />
          {jobDescription && <ModelLoadingRow label="Cohere Rerank Pro" desc="JD relevance scoring" />}
          {jobDescription && <ModelLoadingRow label="Cohere Rerank Fast" desc="Keyword matching" />}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="border border-red-200 bg-red-50/30 rounded-2xl p-6">
        <div className="flex items-start gap-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5">
            <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
          </svg>
          <div>
            <p className="text-sm font-medium text-red-800">AI analysis encountered an issue</p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
            <button onClick={runAnalysis} className="mt-3 text-xs font-medium text-red-700 hover:text-red-800 underline">
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const successModels = result.models.filter((m) => m.status === 'done');
  const errorModels = result.models.filter((m) => m.status === 'error');

  const aspectLabels: Record<string, string> = {
    quality: 'Resume Quality Assessment',
    skills: 'Skills & Career Analysis',
    rewrites: 'Actionable Rewrites',
  };

  const aspectIcons: Record<string, JSX.Element> = {
    quality: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    skills: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
    rewrites: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-gray-900">AI Deep Analysis</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {successModels.length} of {result.models.length} models responded
            {errorModels.length > 0 && ` \u00B7 ${errorModels.length} failed`}
          </p>
        </div>
        <button
          onClick={() => { setTriggered(false); setResult(null); }}
          className="text-xs text-gray-500 hover:text-gray-700"
        >
          Re-run
        </button>
      </div>

      {/* Model tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex gap-1 -mb-px overflow-x-auto">
          {successModels.map((m, i) => (
            <button
              key={m.model}
              onClick={() => setActiveModel(i)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeModel === i
                  ? 'border-primary-800 text-primary-800'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {aspectIcons[m.aspect]}
              {aspectLabels[m.aspect]}
            </button>
          ))}
          {(result.rerankPro || result.rerankFast) && (
            <button
              onClick={() => setActiveModel(successModels.length)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors ${
                activeModel === successModels.length
                  ? 'border-primary-800 text-primary-800'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
                <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
              </svg>
              JD Relevance Ranking
            </button>
          )}
        </nav>
      </div>

      {/* Active model content */}
      {activeModel < successModels.length && (
        <ModelContent model={successModels[activeModel]} />
      )}

      {/* Rerank results */}
      {activeModel === successModels.length && (result.rerankPro || result.rerankFast) && (
        <RerankResults pro={result.rerankPro} fast={result.rerankFast} />
      )}

      {/* Error models */}
      {errorModels.length > 0 && (
        <div className="space-y-2">
          {errorModels.map((m) => (
            <div key={m.model} className="bg-red-50/50 border border-red-100 rounded-lg px-4 py-3">
              <p className="text-xs text-red-600">
                <span className="font-medium">{m.modelLabel}</span>: {m.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Model attribution */}
      <div className="text-center pt-2">
        <p className="text-[10px] text-gray-400">
          Powered by Gemma 4 31B, Nemotron 120B, GPT-OSS 120B, and Cohere Rerank via OpenRouter
        </p>
      </div>
    </div>
  );
}

function ModelContent({ model }: { model: AIModelResult }) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      <div className="bg-gray-50 px-4 py-2.5 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-xs font-semibold text-gray-700">{model.modelLabel}</span>
        </div>
        <span className="text-[10px] text-gray-400 font-mono">{model.model}</span>
      </div>
      <div className="p-5">
        <div className="prose prose-sm max-w-none text-gray-700 prose-headings:text-gray-900 prose-headings:font-semibold prose-h2:text-base prose-h2:mt-5 prose-h2:mb-2 prose-h3:text-sm prose-p:text-sm prose-p:leading-relaxed prose-li:text-sm prose-strong:text-gray-800">
          <MarkdownRenderer content={model.content} />
        </div>
      </div>
    </div>
  );
}

function MarkdownRenderer({ content }: { content: string }) {
  // Simple markdown to HTML conversion
  const lines = content.split('\n');
  const elements: JSX.Element[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="text-base font-semibold text-gray-900 mt-5 mb-2">{line.slice(3)}</h2>);
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="text-sm font-semibold text-gray-800 mt-4 mb-1.5">{line.slice(4)}</h3>);
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length && (lines[i].startsWith('- ') || lines[i].startsWith('* '))) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-1.5 my-2">
          {items.map((item, j) => (
            <li key={j} className="text-sm text-gray-700 flex items-start gap-2">
              <span className="text-primary-500 mt-1 flex-shrink-0">-</span>
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ul>
      );
      continue;
    } else if (/^\d+\.\s/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, ''));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="space-y-1.5 my-2 list-decimal list-inside">
          {items.map((item, j) => (
            <li key={j} className="text-sm text-gray-700">
              <span dangerouslySetInnerHTML={{ __html: inlineFormat(item) }} />
            </li>
          ))}
        </ol>
      );
      continue;
    } else if (line.trim() === '') {
      // skip blank lines
    } else {
      elements.push(
        <p key={i} className="text-sm text-gray-700 leading-relaxed my-1.5" dangerouslySetInnerHTML={{ __html: inlineFormat(line) }} />
      );
    }
    i++;
  }

  return <>{elements}</>;
}

function inlineFormat(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-gray-900 font-semibold">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">$1</code>');
}

function RerankResults({ pro, fast }: { pro: RerankSection[] | null; fast: RerankSection[] | null }) {
  const sections = pro || fast || [];
  const source = pro ? 'Cohere Rerank Pro' : 'Cohere Rerank Fast';

  if (sections.length === 0) {
    return (
      <div className="text-center py-8 text-sm text-gray-400">
        No reranking results available. Provide a job description to enable relevance ranking.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-700">Resume sections ranked by relevance to your job description</p>
        <span className="text-[10px] text-gray-400">{source}</span>
      </div>
      <div className="space-y-2">
        {sections.map((section, i) => {
          const color = section.relevanceScore >= 70 ? '#16A34A' : section.relevanceScore >= 40 ? '#D97706' : '#DC2626';
          return (
            <div key={i} className="border border-gray-200 rounded-lg p-3.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-medium text-gray-500">Section {section.index + 1}</span>
                <span className="text-sm font-bold" style={{ color }}>{section.relevanceScore}%</span>
              </div>
              <p className="text-xs text-gray-600 line-clamp-2">{section.text.substring(0, 200)}</p>
              <div className="mt-2 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${section.relevanceScore}%`, backgroundColor: color }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ModelBadge({ label, desc }: { label: string; desc: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-lg border border-white/15">
      <span className="w-1.5 h-1.5 rounded-full bg-primary-300" />
      <span className="text-xs text-white font-medium">{label}</span>
      <span className="text-[10px] text-primary-200">{desc}</span>
    </span>
  );
}

function ModelLoadingRow({ label, desc }: { label: string; desc: string }) {
  return (
    <div className="flex items-center gap-3 bg-white/60 rounded-lg px-3 py-2 border border-primary-100">
      <svg className="animate-spin h-3.5 w-3.5 text-primary-500 flex-shrink-0" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
      </svg>
      <div className="min-w-0 text-left">
        <p className="text-xs font-medium text-gray-800">{label}</p>
        <p className="text-[10px] text-gray-500">{desc}</p>
      </div>
    </div>
  );
}
