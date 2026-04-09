import Link from 'next/link';

export const metadata = {
  title: 'How It Works — ATS Score Checker',
  description: 'Learn how our ATS Score Checker analyzes your resume across 25+ parameters against 30+ Applicant Tracking Systems, with AI-powered deep analysis from 5 models.',
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-800 rounded-lg flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-tight text-gray-900">ATS Score Checker</span>
          </Link>
          <Link href="/" className="text-sm text-primary-800 font-medium hover:text-primary-900">
            Check Your Resume
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {/* Hero */}
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">How It Works</h1>
          <p className="text-base text-gray-500 mt-3 max-w-2xl leading-relaxed">
            Understand how our ATS Score Checker analyzes your resume, what parameters we test,
            the AI models behind our deep analysis, and the technology powering it all.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-16">

          {/* Section 1: What is an ATS */}
          <Section
            number="01"
            title="What is an ATS?"
            content={
              <>
                <p>
                  An <strong>Applicant Tracking System (ATS)</strong> is software used by employers to manage
                  job applications. Over 97% of Fortune 500 companies use an ATS to filter, parse, and rank
                  resumes before a human recruiter ever sees them.
                </p>
                <p>
                  Popular ATS systems include Workday, Greenhouse, Lever, iCIMS, Oracle Taleo, SAP SuccessFactors,
                  Ashby, SmartRecruiters, and many more. Each has different parsing engines, scoring algorithms,
                  and keyword matching approaches.
                </p>
                <p>
                  When you submit your resume, the ATS extracts text, parses it into structured fields
                  (name, email, skills, experience, education), and scores it against the job requirements.
                  Resumes that score below the threshold are automatically filtered out &mdash; never seen by a recruiter.
                </p>
              </>
            }
          />

          {/* Section 2: How We Score */}
          <Section
            number="02"
            title="How We Score Your Resume"
            content={
              <>
                <p>
                  Our engine simulates what real ATS systems do when they process your resume. We analyze
                  your document across <strong>6 scoring categories</strong> and <strong>25+ individual parameters</strong>,
                  each weighted according to the specific ATS you select.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                  <CategoryCard
                    title="Format Compatibility"
                    weight="15-20%"
                    params={['File format (PDF/DOCX)', 'Text extractability', 'Character encoding', 'Layout simplicity (no tables/columns)', 'Resume length', 'Headers & footers']}
                  />
                  <CategoryCard
                    title="Content Structure"
                    weight="20-25%"
                    params={['Contact information completeness', 'LinkedIn profile', 'Professional summary', 'Experience section', 'Education section', 'Skills section', 'Standard headings', 'Date consistency']}
                  />
                  <CategoryCard
                    title="Content Quality"
                    weight="20-25%"
                    params={['Action verbs usage', 'Quantified achievements', 'Bullet points', 'Experience entry quality', 'Education completeness', 'Strong language (no filler)', 'Certifications']}
                  />
                  <CategoryCard
                    title="Keyword Optimization"
                    weight="15-20%"
                    params={['Hard skills coverage', 'Soft skills coverage', 'Keyword variety', 'Industry terminology', 'Spelling accuracy']}
                  />
                  <CategoryCard
                    title="Readability & Language"
                    weight="10%"
                    params={['Sentence length', 'Passive voice detection', 'Verb tense consistency', 'Word repetition', 'Reading level']}
                  />
                  <CategoryCard
                    title="Job Description Match"
                    weight="20% (when JD provided)"
                    params={['Overall keyword overlap', 'Hard skills match', 'Soft skills match', 'Title & role alignment', 'Experience level match', 'Education requirements match']}
                  />
                </div>
              </>
            }
          />

          {/* Section 3: What We Analyze */}
          <Section
            number="03"
            title="Deep Analysis Features"
            content={
              <>
                <p>Beyond the score, we provide comprehensive analysis that goes deeper than any other ATS checker:</p>

                <div className="space-y-4 my-6">
                  <FeatureRow
                    title="What the ATS Sees"
                    desc="View the raw text extracted from your resume exactly as an ATS parser would read it. See which sections, skills, and contact information were successfully detected."
                  />
                  <FeatureRow
                    title="Experience Deep Dive"
                    desc="Each job entry is scored individually across 8 checks: job title, company, dates, bullet points, metrics, action verbs, language quality, and career progression signals. Includes concrete rewrite suggestions for weak bullet points."
                  />
                  <FeatureRow
                    title="Skills Breakdown"
                    desc="Your skills are categorized into groups (Programming, Cloud, Data, Design, Business, etc.) and compared against industry databases. See which skills are found, which are missing, and which to add."
                  />
                  <FeatureRow
                    title="Readability Analysis"
                    desc="We measure sentence length, passive voice usage, verb tense consistency, word repetition, and reading level. ATS AI systems use NLP — readable resumes score higher."
                  />
                  <FeatureRow
                    title="Employment Gap Detection"
                    desc="We parse date ranges from your experience entries and flag gaps longer than 3 months. Includes severity ratings and advice on how to address them."
                  />
                  <FeatureRow
                    title="ATS-Specific Tips"
                    desc="Each of our 30+ ATS profiles includes specific tips and known parsing quirks. Workday handles PDFs differently than Oracle Taleo. Greenhouse scores differently than iCIMS. We tailor advice to the exact system you&apos;re targeting."
                  />
                  <FeatureRow
                    title="Prioritized Recommendations"
                    desc="Every recommendation is ranked by impact (Critical, High, Medium, Low) with examples. Fix the most impactful issues first to maximize your score improvement."
                  />
                </div>
              </>
            }
          />

          {/* Section 4: ATS Systems Covered */}
          <Section
            number="04"
            title="30+ ATS Systems Covered"
            content={
              <>
                <p>We maintain profiles for the most widely used ATS platforms globally, grouped into four categories:</p>

                <div className="space-y-4 my-6">
                  <ATSGroup
                    title="Enterprise HCM Suites"
                    systems="Workday, Oracle Taleo, SAP SuccessFactors, ADP, Ceridian Dayforce, UKG Pro, Darwinbox, BambooHR, PeopleStrong"
                  />
                  <ATSGroup
                    title="Best-of-Breed ATS"
                    systems="Greenhouse, Lever, iCIMS, SmartRecruiters, Ashby, Workable, Bullhorn, Jobvite, Zoho Recruit, Breezy HR, Recruitee, Teamtailor, Manatal, Pinpoint"
                  />
                  <ATSGroup
                    title="SMB & Regional"
                    systems="greytHR (India), Keka (India), Zimyo (India)"
                  />
                  <ATSGroup
                    title="Staffing & Niche"
                    systems="CEIPAL, JobDiva, NEOGOV (public sector)"
                  />
                </div>

                <p>
                  Each profile includes specific scoring weights, format preferences, parsing strength ratings,
                  and ATS-specific tips based on how that particular system processes resumes.
                </p>
              </>
            }
          />

          {/* Section 5: AI-Powered Deep Analysis (NEW) */}
          <Section
            number="05"
            title="AI-Powered Deep Analysis"
            content={
              <>
                <p>
                  Beyond rule-based scoring, we offer an optional <strong>AI-powered deep analysis</strong> that
                  runs <strong>5 specialized AI models in parallel</strong> via <strong>OpenRouter</strong>. Each model
                  focuses on a different aspect of your resume, giving you a multi-dimensional view that no single
                  model could provide alone.
                </p>

                <p>
                  AI analysis is <strong>opt-in</strong> &mdash; you click a button to trigger it after your initial
                  score is calculated. It&apos;s not automatic, so you&apos;re always in control. And because we use
                  free-tier models, there&apos;s <strong>no cost</strong> to you.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                  <AIModelCard
                    model="Gemma 4 31B"
                    modelId="google/gemma-4-31b-it:free"
                    focus="Resume Quality Assessment"
                    details={[
                      'Overall quality & ATS compatibility rating',
                      'Professional tone analysis',
                      'Top strengths identification',
                      'Critical issues flagged',
                    ]}
                  />
                  <AIModelCard
                    model="Nemotron 120B"
                    modelId="nvidia/nemotron-3-super-120b-a12b:free"
                    focus="Skills & Career Analysis"
                    details={[
                      'Skills gap analysis',
                      'Career trajectory assessment',
                      'Best-fit industries',
                      'Competitive positioning',
                      'Strategic recommendations',
                    ]}
                  />
                  <AIModelCard
                    model="GPT-OSS 120B"
                    modelId="openai/gpt-oss-120b:free"
                    focus="Actionable Rewrites"
                    details={[
                      'Before/after bullet point rewrites',
                      'Improved professional summary',
                      'Keywords to add',
                      'Formatting fixes',
                    ]}
                  />
                  <AIModelCard
                    model="Cohere Rerank Pro"
                    modelId="cohere/rerank-4-pro"
                    focus="JD Relevance Ranking"
                    details={[
                      'Ranks each resume section by relevance to job description',
                      'Deep semantic matching (when JD provided)',
                      'Section-level relevance scores',
                    ]}
                  />
                  <AIModelCard
                    model="Cohere Rerank Fast"
                    modelId="cohere/rerank-4-fast"
                    focus="Quick Relevance Check"
                    details={[
                      'Fast relevance scoring for keyword-level JD matching',
                      'Lightweight semantic comparison',
                      'Instant keyword alignment feedback',
                    ]}
                  />
                </div>

                <div className="bg-primary-100 rounded-xl p-5 mt-6">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">How It Comes Together</h4>
                  <ul className="space-y-1.5 text-xs text-gray-600">
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                      All 5 models run in parallel using <code className="bg-white/60 px-1 py-0.5 rounded text-primary-800 font-mono">Promise.allSettled</code> for maximum speed
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                      Results are aggregated into a clean, tabbed interface &mdash; one tab per model
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                      Graceful error handling per model &mdash; if one fails, the others still return results
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0" />
                      Uses free models so there&apos;s zero cost to you
                    </li>
                  </ul>
                </div>
              </>
            }
          />

          {/* Section 6: Tech Stack (was 05) */}
          <Section
            number="06"
            title="Technology Behind the Tool"
            content={
              <>
                <p>
                  Our ATS checker is built with modern, high-performance technologies for instant analysis:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                  <TechCard
                    title="Frontend"
                    items={['React 18 with Server Components', 'TypeScript for type safety', 'Tailwind CSS for responsive UI', 'Next.js 14 App Router', 'Inter font for clean typography']}
                  />
                  <TechCard
                    title="Resume Parsing"
                    items={['pdf-parse for PDF text extraction', 'mammoth for DOCX text extraction', 'Custom regex-based section detection', 'Multi-format date parsing', 'Smart skill extraction with word boundaries']}
                  />
                  <TechCard
                    title="Scoring Engine"
                    items={['25+ parameter rule-based scoring', 'Stem-based action verb matching', 'Flesch-based readability analysis', 'Employment gap detection algorithm', 'ATS-specific weight profiles']}
                  />
                  <TechCard
                    title="Analysis"
                    items={['NLP-inspired keyword matching', 'Passive voice detection', 'Verb tense consistency checking', 'Industry terminology databases', 'Smart rewrite suggestion engine']}
                  />
                  <TechCard
                    title="AI Analysis"
                    items={['5 models via OpenRouter API', 'Parallel execution with Promise.allSettled', 'Gemma 4, Nemotron 120B, GPT-OSS 120B', 'Cohere Rerank Pro & Fast for JD matching', 'Graceful error handling per model']}
                  />
                </div>

                <p>
                  All rule-based analysis runs entirely server-side within the Next.js API route. Your resume is never stored,
                  sent to third parties beyond the AI analysis you opt into, or retained after analysis. The entire process happens in a single request-response cycle.
                </p>
              </>
            }
          />

          {/* Section 7: Scoring Methodology (was 06) */}
          <Section
            number="07"
            title="Scoring Methodology"
            content={
              <>
                <p>Our scoring is designed to be realistic and actionable:</p>

                <div className="space-y-3 my-6">
                  <MethodPoint
                    title="Weighted Categories"
                    desc="Each ATS profile defines different weights for the scoring categories. Enterprise ATS like Oracle Taleo weight format compliance higher; modern ATS like Greenhouse weight content quality higher."
                  />
                  <MethodPoint
                    title="Graduated Scoring"
                    desc="Parameters use graduated scales, not binary pass/fail. A resume with 5 bullet points scores differently than one with 15 — both pass, but the denser one scores higher."
                  />
                  <MethodPoint
                    title="No Artificial Inflation"
                    desc="Maximum scores per parameter are capped at 85-95, not 100. This prevents trivially easy checks from inflating your score. A perfect 100 is intentionally difficult to achieve."
                  />
                  <MethodPoint
                    title="JD-Aware Scoring"
                    desc="When you provide a job description, it takes 20% of the overall weight. This means a resume perfectly tailored to a JD scores higher than a generic resume with the same base quality."
                  />
                  <MethodPoint
                    title="Impact Ranking"
                    desc="Every finding is ranked by impact: Critical (score < 30), High (< 50), Medium (< 75), Low (< 90). This helps you prioritize which fixes will improve your score the most."
                  />
                </div>

                <div className="bg-gray-50 rounded-xl p-5 mt-6">
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Score Thresholds</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-green-500" />
                      <span className="text-sm text-gray-700"><strong>80-100:</strong> Likely to Pass — well-optimized for ATS screening</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-amber-500" />
                      <span className="text-sm text-gray-700"><strong>55-79:</strong> Borderline — may or may not pass depending on competition</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full bg-red-500" />
                      <span className="text-sm text-gray-700"><strong>0-54:</strong> Needs Improvement — significant changes required</span>
                    </div>
                  </div>
                </div>
              </>
            }
          />

          {/* Section 8: Privacy (was 07) */}
          <Section
            number="08"
            title="Privacy & Security"
            content={
              <>
                <p>Your privacy is paramount:</p>
                <ul className="list-disc list-inside space-y-1.5 my-4 text-gray-600">
                  <li>Your resume is processed in memory and never stored on disk or in a database</li>
                  <li>Rule-based analysis requires no external API calls</li>
                  <li>AI analysis is opt-in &mdash; your resume is only sent to OpenRouter when you explicitly request it</li>
                  <li>All analysis happens server-side in a single request-response cycle</li>
                  <li>No cookies, tracking, or analytics are used</li>
                  <li>The tool is fully self-contained with zero external dependencies for core analysis</li>
                </ul>
              </>
            }
          />
        </div>

        {/* CTA */}
        <div className="mt-16 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-800 text-white rounded-xl text-sm font-semibold hover:bg-primary-900 transition-colors"
          >
            Check Your Resume Now
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </Link>
        </div>
      </main>
    </div>
  );
}

function Section({ number, title, content }: { number: string; title: string; content: React.ReactNode }) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-4">
        <span className="text-xs font-bold text-primary-800 bg-primary-100 px-2 py-1 rounded-md">{number}</span>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{title}</h2>
      </div>
      <div className="text-sm text-gray-600 leading-relaxed space-y-3">{content}</div>
    </section>
  );
}

function CategoryCard({ title, weight, params }: { title: string; weight: string; params: string[] }) {
  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
        <span className="text-xs text-gray-400">{weight}</span>
      </div>
      <ul className="space-y-1">
        {params.map((p, i) => (
          <li key={i} className="text-xs text-gray-500 flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-gray-300 flex-shrink-0" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FeatureRow({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="border-l-2 border-primary-200 pl-4">
      <h4 className="text-sm font-semibold text-gray-900">{title}</h4>
      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{desc}</p>
    </div>
  );
}

function ATSGroup({ title, systems }: { title: string; systems: string }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3">
      <h4 className="text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">{title}</h4>
      <p className="text-xs text-gray-500">{systems}</p>
    </div>
  );
}

function TechCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="border border-gray-200 rounded-xl p-4">
      <h4 className="text-sm font-semibold text-gray-900 mb-2">{title}</h4>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="text-xs text-gray-500 flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-primary-500 flex-shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function AIModelCard({ model, modelId, focus, details }: { model: string; modelId: string; focus: string; details: string[] }) {
  return (
    <div className="border border-primary-200 rounded-xl p-4 bg-primary-100/30">
      <div className="mb-2">
        <h4 className="text-sm font-semibold text-gray-900">{model}</h4>
        <p className="text-[10px] font-mono text-primary-800/60 leading-tight">{modelId}</p>
      </div>
      <p className="text-xs font-medium text-primary-800 mb-2">{focus}</p>
      <ul className="space-y-1">
        {details.map((d, i) => (
          <li key={i} className="text-xs text-gray-500 flex items-center gap-1.5">
            <span className="w-1 h-1 rounded-full bg-primary-500 flex-shrink-0" />
            {d}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MethodPoint({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-5 h-5 rounded-full bg-primary-100 text-primary-800 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">-</span>
      <div>
        <h4 className="text-sm font-medium text-gray-800">{title}</h4>
        <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
      </div>
    </div>
  );
}
