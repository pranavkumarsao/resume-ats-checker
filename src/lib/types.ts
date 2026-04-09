export interface ATSSystem {
  id: string;
  name: string;
  category: 'enterprise' | 'best-of-breed' | 'smb-regional' | 'staffing-niche';
  description: string;
  parsingStrength: 'high' | 'medium' | 'low';
  preferredFormat: 'docx' | 'pdf' | 'both';
  keyFeatures: string[];
  scoringWeights: ScoringWeights;
  tips: string[];
  parsingQuirks: string[];
}

export interface ScoringWeights {
  formatCompatibility: number;
  contentStructure: number;
  contentQuality: number;
  keywordOptimization: number;
}

export interface ParameterScore {
  name: string;
  score: number;
  maxScore: number;
  status: 'pass' | 'warning' | 'fail';
  details: string;
  category: ScoreCategory;
  suggestions: string[];
  impact: 'critical' | 'high' | 'medium' | 'low';
}

export type ScoreCategory =
  | 'format'
  | 'structure'
  | 'content'
  | 'keywords'
  | 'readability'
  | 'jd-match';

export interface CategoryScore {
  category: ScoreCategory;
  label: string;
  score: number;
  maxScore: number;
  parameters: ParameterScore[];
}

export interface JDMatchResult {
  overallMatch: number;
  hardSkillsMatch: number;
  softSkillsMatch: number;
  titleAlignment: number;
  experienceMatch: number;
  educationMatch: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
}

export interface ResumeAnalysis {
  overallScore: number;
  passStatus: 'likely-pass' | 'borderline' | 'likely-fail';
  selectedATS: string;
  categories: CategoryScore[];
  parameters: ParameterScore[];
  jdMatch: JDMatchResult | null;
  summary: string;
  topIssues: string[];
  recommendations: Recommendation[];
  parsedSections: ParsedSections;
  experienceDeepDive: ExperienceDeepDive[];
  readabilityStats: ReadabilityStats;
  skillsAnalysis: SkillsAnalysis;
  atsTips: ATSTip[];
  employmentGaps: EmploymentGap[];
}

export interface Recommendation {
  text: string;
  impact: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  example?: string;
}

export interface ParsedSections {
  contactInfo: ContactInfo;
  summary: string | null;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  certifications: string[];
  rawText: string;
  wordCount: number;
  lineCount: number;
}

export interface ContactInfo {
  hasEmail: boolean;
  hasPhone: boolean;
  hasLocation: boolean;
  hasLinkedIn: boolean;
  hasName: boolean;
  hasPortfolio: boolean;
}

export interface ExperienceEntry {
  text: string;
  hasDates: boolean;
  hasTitle: boolean;
  hasCompany: boolean;
  bulletPoints: number;
  hasQuantifiedResults: boolean;
  hasActionVerbs: boolean;
  startYear?: number;
  endYear?: number | 'present';
  title?: string;
}

export interface EducationEntry {
  text: string;
  hasDegree: boolean;
  hasInstitution: boolean;
  hasYear: boolean;
}

export interface ExperienceDeepDive {
  title: string;
  company: string;
  dateRange: string;
  overallScore: number;
  checks: ExperienceCheck[];
  rewriteSuggestions: RewriteSuggestion[];
}

export interface ExperienceCheck {
  name: string;
  passed: boolean;
  detail: string;
}

export interface RewriteSuggestion {
  original: string;
  improved: string;
  reason: string;
}

export interface ReadabilityStats {
  avgSentenceLength: number;
  avgWordLength: number;
  longSentences: number;
  readingLevel: string;
  passiveVoiceCount: number;
  verbTenseIssues: VerbTenseIssue[];
  repetitions: RepetitionIssue[];
}

export interface VerbTenseIssue {
  text: string;
  issue: string;
}

export interface RepetitionIssue {
  word: string;
  count: number;
}

export interface SkillsAnalysis {
  foundHardSkills: string[];
  foundSoftSkills: string[];
  missingCommonSkills: string[];
  skillsByCategory: SkillCategory[];
  totalSkillsInResume: number;
}

export interface SkillCategory {
  name: string;
  skills: { name: string; found: boolean }[];
}

export interface ATSTip {
  title: string;
  description: string;
  importance: 'high' | 'medium' | 'low';
}

export interface EmploymentGap {
  between: string;
  gapMonths: number;
  severity: 'ok' | 'notable' | 'significant';
}

export interface AnalyzeRequest {
  resumeText: string;
  fileName: string;
  fileType: 'pdf' | 'docx';
  selectedATS: string;
  jobDescription?: string;
}
