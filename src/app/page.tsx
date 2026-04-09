'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import ResumeUploader from '@/components/ResumeUploader';
import ATSSelector from '@/components/ATSSelector';
import JobDescriptionInput from '@/components/JobDescriptionInput';
import ScoreDisplay from '@/components/ScoreDisplay';
import DetailedAnalysis from '@/components/DetailedAnalysis';
import Recommendations from '@/components/Recommendations';
import ParsedPreview from '@/components/ParsedPreview';
import ExperienceAnalysis from '@/components/ExperienceAnalysis';
import SkillsAnalysis from '@/components/SkillsAnalysis';
import ATSInsights from '@/components/ATSInsights';
import ReadabilityInsights from '@/components/ReadabilityInsights';
import AIAnalysis from '@/components/AIAnalysis';
import { ResumeAnalysis } from '@/lib/types';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [selectedATS, setSelectedATS] = useState('generic');
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'experience' | 'skills' | 'readability' | 'ai'>('overview');
  const resultsRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = async () => {
    if (!file) return;

    setIsAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setActiveTab('overview');

    try {
      const formData = new FormData();
      formData.append('resume', file);
      formData.append('atsId', selectedATS);
      if (jobDescription.trim()) {
        formData.append('jobDescription', jobDescription);
      }

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to analyze resume');
      }

      const data: ResumeAnalysis = await res.json();
      setAnalysis(data);

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setAnalysis(null);
    setError(null);
    setJobDescription('');
    setSelectedATS('generic');
    setActiveTab('overview');
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Hero */}
        <div className="text-center mb-8 sm:mb-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Check Your Resume&apos;s ATS Score
          </h1>
          <p className="text-sm sm:text-base text-gray-500 mt-2 max-w-lg mx-auto leading-relaxed">
            Upload your resume to see how it performs against real Applicant Tracking Systems.
            Get detailed scores across 25+ parameters and actionable recommendations.
          </p>
          <Link
            href="/how-it-works"
            className="inline-flex items-center gap-1 mt-3 text-xs text-primary-800 hover:text-primary-900 font-medium"
          >
            How does this work?
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>

        {/* Input Section */}
        <div className="space-y-4 sm:space-y-5">
          {/* Step 1: Upload */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-full bg-primary-800 text-white flex items-center justify-center text-xs font-bold">1</span>
              <span className="text-sm font-medium text-gray-700">Upload your resume</span>
            </div>
            <ResumeUploader
              file={file}
              onFileSelect={setFile}
              onRemove={() => { setFile(null); setAnalysis(null); }}
            />
          </div>

          {/* Step 2: Select ATS */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-full bg-primary-800 text-white flex items-center justify-center text-xs font-bold">2</span>
              <span className="text-sm font-medium text-gray-700">Choose the ATS you&apos;re applying through</span>
            </div>
            <ATSSelector selectedATS={selectedATS} onSelect={setSelectedATS} />
          </div>

          {/* Step 3: Job Description (Optional) */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-5 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-xs font-bold">3</span>
              <span className="text-sm font-medium text-gray-700">Add a job description for matching</span>
            </div>
            <JobDescriptionInput value={jobDescription} onChange={setJobDescription} />
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 flex items-start gap-3">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!file || isAnalyzing}
            className={`
              w-full py-3.5 rounded-xl text-sm font-semibold transition-all duration-200
              ${file && !isAnalyzing
                ? 'bg-primary-800 text-white hover:bg-primary-900 active:bg-primary-900 shadow-sm hover:shadow'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }
            `}
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Analyzing your resume...
              </span>
            ) : (
              'Analyze Resume'
            )}
          </button>
        </div>

        {/* Results */}
        {analysis && (
          <div ref={resultsRef} className="mt-10 sm:mt-12 pb-16">
            <div className="border-t border-gray-100 pt-8 sm:pt-10">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Analysis Results</h2>
                <button
                  onClick={handleReset}
                  className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  Start over
                </button>
              </div>

              {/* Score Display - always visible */}
              <ScoreDisplay analysis={analysis} />

              {/* Navigation Tabs */}
              <div className="mt-8 border-b border-gray-200">
                <nav className="flex gap-1 -mb-px overflow-x-auto">
                  <TabButton label="Overview" id="overview" active={activeTab} onClick={setActiveTab} />
                  <TabButton label="Parameter Details" id="details" active={activeTab} onClick={setActiveTab} />
                  <TabButton label="Experience" id="experience" active={activeTab} onClick={setActiveTab} count={analysis.experienceDeepDive.length} />
                  <TabButton label="Skills" id="skills" active={activeTab} onClick={setActiveTab} />
                  <TabButton label="Readability" id="readability" active={activeTab} onClick={setActiveTab} />
                  <TabButton label="AI Deep Analysis" id="ai" active={activeTab} onClick={setActiveTab} highlight />
                </nav>
              </div>

              {/* Tab Content */}
              <div className="mt-6 space-y-8">
                {activeTab === 'overview' && (
                  <>
                    {/* AI Deep Analysis CTA */}
                    <button
                      onClick={() => setActiveTab('ai')}
                      className="w-full bg-gradient-to-r from-primary-800 to-primary-600 rounded-2xl p-5 sm:p-6 text-left hover:from-primary-900 hover:to-primary-700 transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                            </svg>
                          </div>
                          <div>
                            <h3 className="text-white font-semibold text-sm sm:text-base">Get AI Deep Analysis</h3>
                            <p className="text-primary-200 text-xs sm:text-sm mt-0.5">
                              5 AI models analyze your resume for expert-level feedback, rewrites, and career insights
                            </p>
                          </div>
                        </div>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 ml-3 group-hover:translate-x-1 transition-transform">
                          <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                        </svg>
                      </div>
                      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-white/10">
                        <span className="text-[10px] text-primary-200 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-300" /> Gemma 4 31B
                        </span>
                        <span className="text-[10px] text-primary-200 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-300" /> Nemotron 120B
                        </span>
                        <span className="text-[10px] text-primary-200 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-300" /> GPT-OSS 120B
                        </span>
                        <span className="text-[10px] text-primary-200 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary-300" /> Cohere Rerank
                        </span>
                      </div>
                    </button>

                    {/* ATS-specific tips + Employment gaps */}
                    <ATSInsights
                      tips={analysis.atsTips}
                      gaps={analysis.employmentGaps}
                      atsName={analysis.selectedATS}
                    />

                    {/* Recommendations */}
                    <Recommendations analysis={analysis} />

                    {/* What ATS Sees */}
                    <ParsedPreview parsed={analysis.parsedSections} />

                    {/* Why ATS Matters */}
                    <div className="border border-gray-200 rounded-xl p-5 sm:p-6">
                      <h3 className="text-sm font-semibold text-gray-900 mb-2">Why ATS Compatibility Matters</h3>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Over 97% of Fortune 500 companies use Applicant Tracking Systems to filter resumes before
                        a human recruiter sees them. Systems like Workday, Greenhouse, iCIMS, and Lever use resume
                        parsing, keyword matching, and AI scoring to rank candidates. A well-optimized resume can
                        significantly increase your chances of getting past the initial screening.
                      </p>
                      <Link href="/how-it-works" className="text-xs text-primary-600 font-medium hover:text-primary-700 mt-2 inline-block">
                        Learn more about how we test
                      </Link>
                    </div>
                  </>
                )}

                {activeTab === 'details' && (
                  <DetailedAnalysis analysis={analysis} />
                )}

                {activeTab === 'experience' && (
                  <ExperienceAnalysis entries={analysis.experienceDeepDive} />
                )}

                {activeTab === 'skills' && (
                  <SkillsAnalysis analysis={analysis.skillsAnalysis} />
                )}

                {activeTab === 'readability' && (
                  <ReadabilityInsights stats={analysis.readabilityStats} />
                )}

                {activeTab === 'ai' && (
                  <AIAnalysis
                    resumeText={analysis.parsedSections.rawText}
                    score={analysis.overallScore}
                    atsName={analysis.selectedATS}
                    jobDescription={jobDescription || undefined}
                    resumeSections={[
                      ...(analysis.parsedSections.summary ? [`Summary: ${analysis.parsedSections.summary}`] : []),
                      ...analysis.parsedSections.experience.map((e) => e.text),
                      ...analysis.parsedSections.education.map((e) => e.text),
                      ...(analysis.parsedSections.skills.length > 0 ? [`Skills: ${analysis.parsedSections.skills.join(', ')}`] : []),
                      ...(analysis.parsedSections.certifications.length > 0 ? [`Certifications: ${analysis.parsedSections.certifications.join(', ')}`] : []),
                    ]}
                  />
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        {!analysis && (
          <div className="mt-16 sm:mt-20 text-center">
            <p className="text-xs text-gray-400 mb-4">
              Supports 30+ ATS systems including
            </p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-gray-400">
              <span>Workday</span>
              <span>Greenhouse</span>
              <span>Lever</span>
              <span>iCIMS</span>
              <span>Ashby</span>
              <span>Oracle Taleo</span>
              <span>SAP SuccessFactors</span>
              <span>SmartRecruiters</span>
              <span>Workable</span>
              <span>BambooHR</span>
              <span>Zoho Recruit</span>
              <span>+20 more</span>
            </div>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-1 mt-4 text-xs text-primary-800 hover:text-primary-900 font-medium"
            >
              How does this work?
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

function TabButton({
  label, id, active, onClick, count, highlight
}: {
  label: string; id: string; active: string; onClick: (id: any) => void; count?: number; highlight?: boolean;
}) {
  const isActive = active === id;
  return (
    <button
      onClick={() => onClick(id)}
      className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors flex items-center gap-1.5 ${
        isActive
          ? 'border-primary-800 text-primary-800'
          : highlight
          ? 'border-transparent text-primary-500 hover:text-primary-800 hover:border-primary-300'
          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
      }`}
    >
      {highlight && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      )}
      {label}
      {highlight && !isActive && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-500" />
        </span>
      )}
      {count !== undefined && count > 0 && (
        <span className={`text-xs px-1.5 py-0.5 rounded-full ${
          isActive ? 'bg-primary-50 text-primary-800' : 'bg-gray-100 text-gray-500'
        }`}>
          {count}
        </span>
      )}
    </button>
  );
}
