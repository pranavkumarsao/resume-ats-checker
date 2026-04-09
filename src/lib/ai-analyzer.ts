export interface AIModelResult {
  model: string;
  modelLabel: string;
  content: string;
  status: 'done' | 'error';
  aspect: 'quality' | 'skills' | 'rewrites';
}

export interface RerankSection {
  text: string;
  relevanceScore: number;
  index: number;
}

export interface AIAnalysisResult {
  models: AIModelResult[];
  rerankPro: RerankSection[] | null;
  rerankFast: RerankSection[] | null;
}

const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_RERANK_URL = 'https://openrouter.ai/api/v1/rerank';

async function callChat(
  apiKey: string,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number = 2000
): Promise<string> {
  const res = await fetch(OPENROUTER_CHAT_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://ats-checker.app',
      'X-Title': 'ATS Score Checker',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: maxTokens,
      temperature: 0.3,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`${model} failed (${res.status}): ${errBody.substring(0, 200)}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function callRerank(
  apiKey: string,
  model: string,
  query: string,
  documents: string[],
  topN: number = 10
): Promise<RerankSection[]> {
  const res = await fetch(OPENROUTER_RERANK_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://ats-checker.app',
      'X-Title': 'ATS Score Checker',
    },
    body: JSON.stringify({
      model,
      query,
      documents,
      top_n: topN,
    }),
  });

  if (!res.ok) {
    throw new Error(`Rerank ${model} failed (${res.status})`);
  }

  const data = await res.json();
  const results: RerankSection[] = (data.results || []).map((r: any) => ({
    text: documents[r.index] || '',
    relevanceScore: Math.round((r.relevance_score || 0) * 100),
    index: r.index,
  }));

  return results;
}

// ─── Model 1: Gemma — Resume Quality Assessment ────────────────────────
function buildQualityPrompt(resumeText: string, score: number, atsName: string, jd?: string): string {
  let prompt = `Analyze this resume for ATS compatibility and quality. The rule-based ATS score is ${score}/100 for ${atsName}.

RESUME:
---
${resumeText.substring(0, 4000)}
---`;

  if (jd) {
    prompt += `

JOB DESCRIPTION:
---
${jd.substring(0, 2000)}
---`;
  }

  prompt += `

Provide your analysis in this EXACT format:

## Overall Assessment
(2-3 sentences on resume quality and ATS readiness)

## Top Strengths
- (strength 1)
- (strength 2)
- (strength 3)

## Critical Issues
- (issue 1 with specific fix)
- (issue 2 with specific fix)
- (issue 3 with specific fix)

## ATS Compatibility Notes
- (how ATS parsers will handle this resume)
- (specific parsing risks)

## Professional Tone
Score: X/10
(brief explanation)`;

  return prompt;
}

// ─── Model 2: Nemotron — Skills & Career Analysis ─────────────────────
function buildSkillsPrompt(resumeText: string, jd?: string): string {
  let prompt = `You are a senior career strategist. Analyze this resume deeply:

RESUME:
---
${resumeText.substring(0, 4000)}
---`;

  if (jd) {
    prompt += `

TARGET JOB DESCRIPTION:
---
${jd.substring(0, 2000)}
---`;
  }

  prompt += `

Provide analysis in this EXACT format:

## Skills Gap Analysis
- (missing skill 1 — why it matters and how to add it)
- (missing skill 2)
- (missing skill 3)
- (missing skill 4)
- (missing skill 5)

## Career Trajectory Assessment
(2-3 sentences on career progression, growth signals, and any concerns)

## Best-Fit Roles & Industries
- (role/industry 1 — why)
- (role/industry 2 — why)
- (role/industry 3 — why)

## Competitive Positioning
(What makes this candidate stand out? What makes them blend in? 2-3 sentences)

## Strategic Recommendations
1. (highest-impact change)
2. (second-highest)
3. (third)
4. (fourth)
5. (fifth)`;

  return prompt;
}

// ─── Model 3: GPT-OSS — Actionable Rewrites ──────────────────────────
function buildRewritePrompt(resumeText: string, jd?: string): string {
  let prompt = `You are an expert resume writer who specializes in ATS optimization. For this resume:

RESUME:
---
${resumeText.substring(0, 4000)}
---`;

  if (jd) {
    prompt += `

TARGET JOB DESCRIPTION:
---
${jd.substring(0, 2000)}
---`;
  }

  prompt += `

Provide in this EXACT format:

## Bullet Point Rewrites
For the 5 weakest bullet points, provide before and after:

**Before:** (original text)
**After:** (improved version — more impactful, quantified, action-verb-led)
**Why:** (1 sentence explanation)

(repeat for 5 bullets)

## Improved Professional Summary
(Write a 3-4 sentence professional summary optimized for ATS)

## Keywords to Add
Add these specific keywords/phrases to improve ATS matching:
- (keyword 1 — where to add it)
- (keyword 2)
- (keyword 3)
- (keyword 4)
- (keyword 5)
- (keyword 6)
- (keyword 7)
- (keyword 8)

## Formatting Quick Fixes
- (fix 1)
- (fix 2)
- (fix 3)`;

  return prompt;
}

// ─── Main Analysis Function ───────────────────────────────────────────
export async function runAIAnalysis(
  apiKey: string,
  resumeText: string,
  score: number,
  atsName: string,
  jobDescription?: string,
  resumeSections?: string[]
): Promise<AIAnalysisResult> {
  const systemPrompt = 'You are a professional resume analyst and career advisor. Be specific, actionable, and concise. Use markdown formatting. Do not use generic advice — refer to actual content in the resume.';

  // Run all models in parallel
  const [qualityResult, skillsResult, rewriteResult, rerankProResult, rerankFastResult] = await Promise.allSettled([
    // Model 1: Gemma 4 31B — Quality Assessment
    callChat(
      apiKey,
      'google/gemma-4-31b-it:free',
      systemPrompt,
      buildQualityPrompt(resumeText, score, atsName, jobDescription),
      2000
    ),

    // Model 2: Nemotron 120B — Skills & Career
    callChat(
      apiKey,
      'nvidia/nemotron-3-super-120b-a12b:free',
      systemPrompt,
      buildSkillsPrompt(resumeText, jobDescription),
      2000
    ),

    // Model 3: GPT-OSS 120B — Rewrites
    callChat(
      apiKey,
      'openai/gpt-oss-120b:free',
      systemPrompt,
      buildRewritePrompt(resumeText, jobDescription),
      2500
    ),

    // Model 4: Cohere Rerank Pro — Section relevance (only if JD provided)
    jobDescription && resumeSections && resumeSections.length > 0
      ? callRerank(apiKey, 'cohere/rerank-4-pro', jobDescription.substring(0, 2000), resumeSections, Math.min(resumeSections.length, 15))
      : Promise.resolve(null),

    // Model 5: Cohere Rerank Fast — Keyword relevance (only if JD provided)
    jobDescription && resumeSections && resumeSections.length > 0
      ? callRerank(apiKey, 'cohere/rerank-4-fast', jobDescription.substring(0, 2000), resumeSections, Math.min(resumeSections.length, 15))
      : Promise.resolve(null),
  ]);

  const models: AIModelResult[] = [
    {
      model: 'google/gemma-4-31b-it:free',
      modelLabel: 'Gemma 4 31B',
      content: qualityResult.status === 'fulfilled' ? qualityResult.value : `Error: ${(qualityResult as PromiseRejectedResult).reason?.message || 'Unknown error'}`,
      status: qualityResult.status === 'fulfilled' ? 'done' : 'error',
      aspect: 'quality',
    },
    {
      model: 'nvidia/nemotron-3-super-120b-a12b:free',
      modelLabel: 'Nemotron 120B',
      content: skillsResult.status === 'fulfilled' ? skillsResult.value : `Error: ${(skillsResult as PromiseRejectedResult).reason?.message || 'Unknown error'}`,
      status: skillsResult.status === 'fulfilled' ? 'done' : 'error',
      aspect: 'skills',
    },
    {
      model: 'openai/gpt-oss-120b:free',
      modelLabel: 'GPT-OSS 120B',
      content: rewriteResult.status === 'fulfilled' ? rewriteResult.value : `Error: ${(rewriteResult as PromiseRejectedResult).reason?.message || 'Unknown error'}`,
      status: rewriteResult.status === 'fulfilled' ? 'done' : 'error',
      aspect: 'rewrites',
    },
  ];

  const rerankPro = rerankProResult.status === 'fulfilled' ? rerankProResult.value : null;
  const rerankFast = rerankFastResult.status === 'fulfilled' ? rerankFastResult.value : null;

  return { models, rerankPro, rerankFast };
}
