import {
  ParsedSections,
  ParameterScore,
  CategoryScore,
  ResumeAnalysis,
  JDMatchResult,
  ContactInfo,
  ExperienceEntry,
  EducationEntry,
  ScoreCategory,
  Recommendation,
  ExperienceDeepDive,
  ExperienceCheck,
  RewriteSuggestion,
  ReadabilityStats,
  VerbTenseIssue,
  RepetitionIssue,
  SkillsAnalysis,
  SkillCategory,
  ATSTip,
  EmploymentGap,
} from './types';
import { getATSProfile } from './ats-profiles';

// ─── Constants ──────────────────────────────────────────────────────────
// Both past tense AND present/gerund forms for better matching
const ACTION_VERB_STEMS = [
  'achiev', 'administer', 'advanc', 'analyz', 'architect', 'automat',
  'build', 'built', 'collaborat', 'conduct', 'consolidat', 'coordinat', 'creat',
  'decreas', 'deliver', 'design', 'develop', 'direct', 'drove', 'driv',
  'eliminat', 'engineer', 'establish', 'exceed', 'execut', 'expand',
  'facilitat', 'found', 'generat', 'grew', 'grow', 'head', 'identif',
  'implement', 'improv', 'increas', 'influenc', 'initiat', 'innovat',
  'integrat', 'introduc', 'launch', 'led', 'lead', 'manag', 'maximiz',
  'mentor', 'migrat', 'minimiz', 'moderniz', 'negotiat', 'operat',
  'optimiz', 'orchestrat', 'organiz', 'outperform', 'overhaul', 'overs',
  'partner', 'pilot', 'pioneer', 'plan', 'produc', 'program',
  'propos', 'publish', 'rais', 'recommend', 'recruit',
  'redesign', 'reduc', 'refin', 'reorganiz', 'resolv', 'restor',
  'restructur', 'revamp', 'review', 'sav', 'scal', 'simplif',
  'spearhead', 'standardiz', 'streamlin', 'strengthen', 'supervis',
  'surpass', 'train', 'transform', 'troublesh', 'unif', 'upgrad',
  'configur', 'deploy', 'debug', 'monitor', 'maintain', 'evaluat',
  'present', 'communicat', 'edit', 'writ', 'wrote', 'draft',
  'assess', 'audit', 'budget', 'consult', 'forecast',
  'process', 'support', 'handl', 'provid', 'ensur',
  'schedul', 'prioritiz', 'document', 'report',
];

const STANDARD_SECTIONS = [
  'summary', 'professional summary', 'objective', 'career objective',
  'experience', 'work experience', 'professional experience', 'employment history',
  'education', 'academic background', 'qualifications',
  'skills', 'technical skills', 'core competencies', 'key skills', 'areas of expertise',
  'certifications', 'licenses', 'certificates',
  'projects', 'key projects', 'personal projects',
  'awards', 'honors', 'achievements',
  'publications', 'languages', 'volunteer', 'interests',
  'references',
];

const HARD_SKILLS_COMMON = [
  'python', 'java', 'javascript', 'typescript', 'react', 'angular', 'vue',
  'node.js', 'nodejs',
  'sql', 'nosql', 'mongodb', 'postgresql', 'mysql', 'redis', 'elasticsearch',
  'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'ci/cd',
  'git', 'linux', 'agile', 'scrum', 'jira', 'confluence',
  'machine learning', 'deep learning', 'nlp', 'computer vision', 'data science',
  'tableau', 'power bi', 'excel', 'salesforce', 'sap', 'oracle',
  'figma', 'sketch', 'adobe', 'photoshop', 'illustrator',
  'project management', 'product management', 'business analysis',
  'financial modeling', 'accounting', 'budgeting', 'forecasting',
  'html', 'css', 'sass', 'webpack', 'rest api', 'graphql', 'microservices',
  'c++', 'c#', '.net', 'ruby', 'rust', 'swift', 'kotlin', 'php',
  'spring', 'django', 'flask', 'express', 'next.js', 'nuxt',
  'unit testing', 'integration testing', 'selenium', 'cypress',
  'devops', 'infrastructure', 'networking', 'compliance',
  'marketing', 'seo', 'sem', 'google analytics', 'hubspot',
  'powerpoint', 'word', 'outlook', 'sharepoint', 'microsoft office',
  'google workspace', 'slack', 'trello', 'asana', 'notion',
  'data analysis', 'data visualization', 'statistics',
  'copywriting', 'content management', 'social media',
  'customer service', 'customer success', 'account management',
  'supply chain', 'inventory management', 'logistics',
  'quality assurance', 'quality control',
];

const SOFT_SKILLS = [
  'leadership', 'communication', 'teamwork', 'collaboration', 'problem solving',
  'critical thinking', 'adaptability', 'time management', 'organization',
  'attention to detail', 'creativity', 'innovation', 'decision making',
  'conflict resolution', 'negotiation', 'mentoring', 'coaching',
  'interpersonal', 'presentation', 'public speaking', 'strategic thinking',
  'analytical thinking', 'emotional intelligence', 'work ethic', 'initiative',
  'flexibility', 'resilience', 'self-motivated', 'results-driven',
  'cross-functional', 'stakeholder management', 'client relations',
];

// Short words that can false-positive match as skills when they appear in normal text
const FALSE_POSITIVE_SKILLS = new Set(['go', 'r', 'c', 'crm', 'testing', 'security']);

// Skills grouped by category for deep analysis
const SKILLS_BY_CATEGORY: { name: string; skills: string[] }[] = [
  {
    name: 'Programming',
    skills: ['python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'ruby', 'rust', 'swift', 'kotlin', 'php', 'html', 'css', 'sass', 'sql', 'nosql', '.net', 'go', 'r'],
  },
  {
    name: 'Cloud & DevOps',
    skills: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'terraform', 'jenkins', 'ci/cd', 'devops', 'infrastructure', 'linux', 'networking', 'git'],
  },
  {
    name: 'Frameworks & Libraries',
    skills: ['react', 'angular', 'vue', 'node.js', 'nodejs', 'spring', 'django', 'flask', 'express', 'next.js', 'nuxt', 'webpack', 'rest api', 'graphql', 'microservices'],
  },
  {
    name: 'Data & Analytics',
    skills: ['machine learning', 'deep learning', 'nlp', 'computer vision', 'data science', 'data analysis', 'data visualization', 'statistics', 'tableau', 'power bi', 'excel', 'google analytics', 'elasticsearch', 'mongodb', 'postgresql', 'mysql', 'redis'],
  },
  {
    name: 'Design & UX',
    skills: ['figma', 'sketch', 'adobe', 'photoshop', 'illustrator'],
  },
  {
    name: 'Project Management',
    skills: ['project management', 'product management', 'agile', 'scrum', 'jira', 'confluence', 'trello', 'asana', 'notion'],
  },
  {
    name: 'Marketing',
    skills: ['marketing', 'seo', 'sem', 'hubspot', 'copywriting', 'content management', 'social media', 'google analytics'],
  },
  {
    name: 'Business',
    skills: ['business analysis', 'salesforce', 'sap', 'oracle', 'financial modeling', 'accounting', 'budgeting', 'forecasting', 'customer service', 'customer success', 'account management', 'supply chain', 'inventory management', 'logistics', 'compliance'],
  },
  {
    name: 'Testing & QA',
    skills: ['unit testing', 'integration testing', 'selenium', 'cypress', 'quality assurance', 'quality control'],
  },
  {
    name: 'Productivity & Collaboration',
    skills: ['microsoft office', 'powerpoint', 'word', 'outlook', 'sharepoint', 'google workspace', 'slack'],
  },
];

// Common words to exclude from repetition analysis
const COMMON_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your',
  'about', 'they', 'been', 'their', 'what', 'when', 'which', 'more', 'also',
  'than', 'into', 'some', 'such', 'only', 'other', 'were', 'them', 'then',
  'just', 'over', 'after', 'before', 'between', 'each', 'those', 'these',
  'could', 'would', 'should', 'must', 'able', 'work', 'like', 'well', 'very',
  'being', 'make', 'made', 'know', 'take', 'come', 'want', 'look', 'help',
  'need', 'every', 'most', 'role', 'team', 'using', 'used', 'including',
  'across', 'through', 'while', 'where', 'based', 'both', 'ensure', 'within',
  'company', 'year', 'years', 'new', 'high', 'key', 'part', 'all', 'our',
  'who', 'how', 'can', 'had', 'has', 'was', 'are', 'its', 'but', 'not',
  'you', 'any', 'may', 'own', 'per', 'out', 'get', 'got', 'did', 'does',
]);

// Passive voice patterns
const PASSIVE_PATTERNS = [
  /\bwas\s+\w+ed\b/gi,
  /\bwere\s+\w+ed\b/gi,
  /\bbeen\s+\w+ed\b/gi,
  /\bbeing\s+\w+ed\b/gi,
  /\bis\s+\w+ed\b/gi,
  /\bare\s+\w+ed\b/gi,
  /\bwas\s+\w+en\b/gi,
  /\bwere\s+\w+en\b/gi,
];

// Weak/filler phrase starters for bullet points
const WEAK_BULLET_STARTERS = [
  { pattern: /^responsible\s+for\s+/i, label: 'Responsible for...' },
  { pattern: /^helped\s+(with\s+|to\s+)?/i, label: 'Helped with...' },
  { pattern: /^worked\s+on\s+/i, label: 'Worked on...' },
  { pattern: /^assisted\s+(with\s+|in\s+)?/i, label: 'Assisted in...' },
  { pattern: /^was\s+responsible\s+for\s+/i, label: 'Was responsible for...' },
  { pattern: /^tasked\s+with\s+/i, label: 'Tasked with...' },
  { pattern: /^in\s+charge\s+of\s+/i, label: 'In charge of...' },
  { pattern: /^dealt\s+with\s+/i, label: 'Dealt with...' },
  { pattern: /^duties\s+included?\s+/i, label: 'Duties included...' },
  { pattern: /^participated\s+in\s+/i, label: 'Participated in...' },
];

// Rewrite map for weak starters
const REWRITE_MAP: { pattern: RegExp; replacement: string; reason: string }[] = [
  { pattern: /^responsible\s+for\s+(managing|overseeing|handling)\s+/i, replacement: '$1 ', reason: 'Start with a direct action verb instead of "Responsible for"' },
  { pattern: /^responsible\s+for\s+/i, replacement: 'Managed ', reason: 'Replace "Responsible for" with a strong action verb' },
  { pattern: /^helped\s+(with\s+|to\s+)?/i, replacement: 'Contributed to ', reason: 'Replace vague "Helped" with a more specific action' },
  { pattern: /^worked\s+on\s+/i, replacement: 'Developed ', reason: 'Replace passive "Worked on" with a concrete verb' },
  { pattern: /^assisted\s+(with\s+|in\s+)?/i, replacement: 'Supported ', reason: 'Replace "Assisted" with a more impactful verb' },
  { pattern: /^was\s+responsible\s+for\s+/i, replacement: 'Led ', reason: 'Remove passive voice and lead with action' },
  { pattern: /^tasked\s+with\s+/i, replacement: 'Executed ', reason: 'Replace assignment language with ownership language' },
  { pattern: /^in\s+charge\s+of\s+/i, replacement: 'Directed ', reason: 'Replace "In charge of" with a leadership verb' },
  { pattern: /^dealt\s+with\s+/i, replacement: 'Resolved ', reason: 'Replace vague "Dealt with" with a specific action' },
  { pattern: /^duties\s+included?\s+/i, replacement: 'Delivered ', reason: 'Replace task-listing with achievement-oriented language' },
  { pattern: /^participated\s+in\s+/i, replacement: 'Contributed to ', reason: 'Replace passive participation with active contribution' },
];

// Month names for date parsing
const MONTH_NAMES: Record<string, number> = {
  jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
  apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
  aug: 7, august: 7, sep: 8, sept: 8, september: 8,
  oct: 9, october: 9, nov: 10, november: 10, dec: 11, december: 11,
};

// Progression keywords
const PROGRESSION_KEYWORDS = [
  'promoted', 'advanced', 'elevated', 'upgraded', 'progressed',
  'grew into', 'transitioned to', 'moved up', 'rose to',
  'promotion', 'advancement', 'career growth',
];

// ─── Resume Parser ──────────────────────────────────────────────────────
export function parseResume(text: string): ParsedSections {
  const allLines = text.split('\n').filter((l) => l.trim());
  const rawText = text;
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  const lineCount = allLines.length;

  return {
    contactInfo: extractContactInfo(text),
    summary: extractSummary(text),
    experience: extractExperience(text),
    education: extractEducation(text),
    skills: extractSkills(text),
    certifications: extractCertifications(text),
    rawText,
    wordCount,
    lineCount,
  };
}

function extractContactInfo(text: string): ContactInfo {
  const firstChunk = text.substring(0, 1000);
  const firstLines = firstChunk.split('\n').filter((l) => l.trim());
  return {
    hasEmail: /[\w.-]+@[\w.-]+\.\w{2,}/.test(firstChunk),
    hasPhone: /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(firstChunk),
    hasLocation: /\b[A-Z][a-z]+,\s*[A-Z]{2}\b|\b[A-Z][a-z]+,\s*[A-Z][a-z]+\b|\b\d{5,6}\b/.test(firstChunk),
    hasLinkedIn: /linkedin\.com\/in\//i.test(firstChunk),
    hasName: firstLines.length > 0 && firstLines[0].trim().length > 2 && firstLines[0].trim().length < 60 && !/[@\d]/.test(firstLines[0]),
    hasPortfolio: /github\.com\/|portfolio|behance\.net|dribbble\.com|gitlab\.com\/|bitbucket\.org\//i.test(firstChunk),
  };
}

function extractSummary(text: string): string | null {
  const summaryMatch = text.match(
    /(?:summary|professional\s+summary|objective|career\s+objective|profile|about\s+me|overview)\s*[:\-–—]?\s*\n([\s\S]*?)(?=\n\s*(?:experience|work\s+experience|education|skills|employment|professional\s+experience|technical|projects|certifications|core\s+competencies|qualifications)\s*[:\-–—]?\s*\n)/i
  );
  return summaryMatch ? summaryMatch[1].trim().substring(0, 1000) : null;
}

function extractExperience(text: string): ExperienceEntry[] {
  const expSection = text.match(
    /(?:experience|work\s+experience|professional\s+experience|employment\s+history|employment|work\s+history)\s*[:\-–—]?\s*\n([\s\S]*?)(?=\n\s*(?:education|skills|certifications|projects|awards|publications|languages|volunteer|references|interests|academic)\s*[:\-–—]?\s*\n|$)/i
  );

  if (!expSection) return [];

  const expText = expSection[1];
  const entries: ExperienceEntry[] = [];

  // Split by lines that contain a date range (e.g., "2020 - Present" or "Jan 2019 - Dec 2020")
  const blocks = expText.split(/\n(?=\S.*(?:\d{4}\s*[-–—]\s*(?:\d{4}|present|current)|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}))/i);

  for (const block of blocks) {
    if (block.trim().length < 20) continue;
    const bulletPoints = (block.match(/^[\s]*[•\-\*▪▸►⦿◦‣·→]\s/gm) || []).length;
    const hasQuantified = /\d+%|\$[\d,]+\.?\d*|\d+\s*\+?\s*(?:years?|months?|clients?|projects?|team\s*members?|people|employees|users|customers|revenue|increase|decrease|growth|savings?|million|billion|thousand)\b/i.test(block);
    const blockLower = block.toLowerCase();
    const hasActionVerbs = countActionVerbs(blockLower) > 0;
    const hasDates = /\b(19|20)\d{2}\b|present|current|till\s+date|ongoing/i.test(block);
    const hasTitle = JOB_TITLE_REGEX.test(block);
    const hasCompany = block.split('\n')[0].length > 5;

    // Parse year info for gap detection
    const { startYear, endYear, title } = parseExperienceDates(block);

    entries.push({
      text: block.trim(),
      hasDates,
      hasTitle,
      hasCompany,
      bulletPoints,
      hasQuantifiedResults: hasQuantified,
      hasActionVerbs,
      startYear,
      endYear,
      title,
    });
  }

  return entries.length > 0 ? entries : [{
    text: expText.trim(),
    hasDates: /\b(19|20)\d{2}\b|present|current/i.test(expText),
    hasTitle: JOB_TITLE_REGEX.test(expText),
    hasCompany: true,
    bulletPoints: (expText.match(/^[\s]*[•\-\*▪▸►⦿◦‣·→]\s/gm) || []).length,
    hasQuantifiedResults: /\d+%|\$[\d,]+/i.test(expText),
    hasActionVerbs: countActionVerbs(expText.toLowerCase()) > 0,
  }];
}

// Parse start/end year and title from experience block
function parseExperienceDates(block: string): { startYear?: number; endYear?: number | 'present'; title?: string } {
  const lines = block.split('\n').filter((l) => l.trim());
  const firstLine = lines[0] || '';

  // Extract title from first line or second line
  let title: string | undefined;
  const titleMatch = firstLine.match(JOB_TITLE_REGEX);
  if (titleMatch) {
    const cleaned = stripDatesFromLine(firstLine);
    const pipeParts = cleaned.match(/^(.+?)\s*[|]\s*(.+)$/);
    title = pipeParts ? pipeParts[1].trim() : (cleaned.length > 2 && cleaned.length < 80 ? cleaned : titleMatch[0]);
  }

  // Look for date range patterns
  const dateRangeMatch = block.match(
    /(?:(\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?(\d{4}))\s*[-–—]\s*(?:(\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?(\d{4})|present|current)/i
  );

  if (dateRangeMatch) {
    const startYear = parseInt(dateRangeMatch[2]);
    const endRaw = dateRangeMatch[4];
    const endYear: number | 'present' = endRaw ? parseInt(endRaw) : 'present';
    return { startYear, endYear, title };
  }

  // Fallback: just find years
  const years = block.match(/\b(19|20)\d{2}\b/g);
  if (years && years.length >= 2) {
    const sorted = years.map((y) => parseInt(y)).sort((a, b) => a - b);
    return { startYear: sorted[0], endYear: sorted[sorted.length - 1], title };
  }
  if (years && years.length === 1) {
    const isPresentRole = /present|current|ongoing|till\s+date/i.test(block);
    return { startYear: parseInt(years[0]), endYear: isPresentRole ? 'present' : undefined, title };
  }

  return { title };
}

// Expanded job title regex to cover many more roles
const JOB_TITLE_REGEX = /\b(manager|engineer|developer|analyst|designer|director|lead|senior|junior|associate|coordinator|specialist|consultant|executive|officer|intern|architect|administrator|supervisor|representative|assistant|technician|trainer|recruiter|accountant|scientist|researcher|strategist|writer|editor|marketer|planner|advisor|counsel|attorney|paralegal|nurse|therapist|pharmacist|physician|teacher|professor|instructor|librarian|dispatcher|operator|agent|clerk|secretary|receptionist|cashier|bartender|chef|server|host|housekeeper|custodian|mechanic|electrician|plumber|carpenter|welder|driver|pilot|captain|steward|inspector|auditor|controller|treasurer|vp|ceo|cto|cfo|coo|cio|cmo|president|founder|partner|principal|dean|provost)\b/i;

function extractEducation(text: string): EducationEntry[] {
  const eduSection = text.match(
    /(?:education|academic\s+background|qualifications|academic\s+qualifications)\s*[:\-–—]?\s*\n([\s\S]*?)(?=\n\s*(?:experience|skills|certifications|projects|awards|work|employment|publications|languages|volunteer|references|interests)\s*[:\-–—]?\s*\n|$)/i
  );

  if (!eduSection) return [];

  const eduText = eduSection[1];

  // Group multi-line education entries together using degree or year as an anchor
  const degreeRegex = /\b(bachelor|master|phd|doctorate|mba|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|b\.?e\.?|m\.?e\.?|b\.?tech|m\.?tech|b\.?sc|m\.?sc|diploma|associate|certificate|degree)\b/i;

  // Split into blocks by blank lines or by lines that start a new degree
  const rawLines = eduText.split('\n');
  const entries: EducationEntry[] = [];
  let currentBlock: string[] = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i].trim();
    if (!line) {
      // Blank line: flush current block
      if (currentBlock.length > 0) {
        entries.push(buildEduEntry(currentBlock.join('\n')));
        currentBlock = [];
      }
      continue;
    }

    // If this line starts a new degree AND we already have content, flush previous block
    if (currentBlock.length > 0 && degreeRegex.test(line) && !degreeRegex.test(currentBlock[0])) {
      entries.push(buildEduEntry(currentBlock.join('\n')));
      currentBlock = [line];
    } else {
      currentBlock.push(line);
    }
  }
  if (currentBlock.length > 0) {
    entries.push(buildEduEntry(currentBlock.join('\n')));
  }

  return entries;
}

function buildEduEntry(block: string): EducationEntry {
  return {
    text: block.trim(),
    hasDegree: /\b(bachelor|master|phd|doctorate|mba|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|b\.?e\.?|m\.?e\.?|b\.?tech|m\.?tech|b\.?sc|m\.?sc|diploma|associate|certificate|degree)\b/i.test(block),
    hasInstitution: /\b(university|college|institute|school|academy|polytechnic)\b/i.test(block) || block.split('\n').some((l) => l.trim().length > 10 && !/\d{4}/.test(l)),
    hasYear: /\b(19|20)\d{2}\b/.test(block),
  };
}

function extractSkills(text: string): string[] {
  const skillsSection = text.match(
    /(?:skills|technical\s+skills|core\s+competencies|key\s+skills|areas\s+of\s+expertise|technologies|tools\s+&?\s*technologies|proficiencies)\s*[:\-–—]?\s*\n([\s\S]*?)(?=\n\s*(?:experience|education|certifications|projects|awards|publications|languages|volunteer|references|interests|employment|work)\s*[:\-–—]?\s*\n|$)/i
  );

  if (!skillsSection) {
    // Fallback: match known skills from full text using word boundaries
    return matchSkillsFromText(text);
  }

  const skillsText = skillsSection[1];
  const skills = skillsText
    .split(/[,|•\-\*▪▸►⦿◦‣·→\n;]/)
    .map((s) => s.replace(/^[\s:]+|[\s:]+$/g, '').trim())
    .filter((s) => s.length > 1 && s.length < 50);

  return skills;
}

function matchSkillsFromText(text: string): string[] {
  const found: string[] = [];
  const textLower = text.toLowerCase();
  for (const skill of HARD_SKILLS_COMMON) {
    if (FALSE_POSITIVE_SKILLS.has(skill)) continue;
    // Use word boundary matching for short skills
    if (skill.length <= 3) {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(text)) found.push(skill);
    } else {
      if (textLower.includes(skill.toLowerCase())) found.push(skill);
    }
  }
  return found;
}

function extractCertifications(text: string): string[] {
  const certSection = text.match(
    /(?:certifications?|licenses?|certificates?|professional\s+development)\s*[:\-–—]?\s*\n([\s\S]*?)(?=\n\s*(?:experience|education|skills|projects|awards|publications|languages|volunteer|references|interests|employment|work)\s*[:\-–—]?\s*\n|$)/i
  );

  if (!certSection) return [];

  return certSection[1]
    .split('\n')
    .map((l) => l.replace(/^[\s•\-\*▪▸►⦿◦‣·→]+/, '').trim())
    .filter((l) => l.length > 3);
}

function countActionVerbs(textLower: string): number {
  let count = 0;
  const words = textLower.split(/\s+/);
  for (const word of words) {
    if (word.length < 3) continue;
    for (const stem of ACTION_VERB_STEMS) {
      if (word.startsWith(stem)) {
        count++;
        break;
      }
    }
  }
  return count;
}

// ─── Scoring Functions ──────────────────────────────────────────────────
export function scoreResume(
  parsed: ParsedSections,
  atsId: string,
  fileType: 'pdf' | 'docx',
  jobDescription?: string
): ResumeAnalysis {
  const ats = getATSProfile(atsId);

  const formatParams = scoreFormat(parsed, fileType, ats);
  const structureParams = scoreStructure(parsed);
  const contentParams = scoreContent(parsed);
  const keywordParams = scoreKeywords(parsed);
  const readabilityParams = scoreReadability(parsed);

  const formatCategory: CategoryScore = {
    category: 'format',
    label: 'Format Compatibility',
    score: calcCategoryScore(formatParams),
    maxScore: 100,
    parameters: formatParams,
  };

  const structureCategory: CategoryScore = {
    category: 'structure',
    label: 'Content Structure',
    score: calcCategoryScore(structureParams),
    maxScore: 100,
    parameters: structureParams,
  };

  const contentCategory: CategoryScore = {
    category: 'content',
    label: 'Content Quality',
    score: calcCategoryScore(contentParams),
    maxScore: 100,
    parameters: contentParams,
  };

  const keywordCategory: CategoryScore = {
    category: 'keywords',
    label: 'Keyword Optimization',
    score: calcCategoryScore(keywordParams),
    maxScore: 100,
    parameters: keywordParams,
  };

  const readabilityCategory: CategoryScore = {
    category: 'readability',
    label: 'Readability',
    score: calcCategoryScore(readabilityParams),
    maxScore: 100,
    parameters: readabilityParams,
  };

  // Insert readability before JD match (5th category)
  const categories: CategoryScore[] = [formatCategory, structureCategory, contentCategory, keywordCategory, readabilityCategory];
  const allParams = [...formatParams, ...structureParams, ...contentParams, ...keywordParams, ...readabilityParams];

  // JD Match
  let jdMatch: JDMatchResult | null = null;
  let jdCategory: CategoryScore | null = null;
  if (jobDescription && jobDescription.trim().length > 30) {
    jdMatch = matchJobDescription(parsed, jobDescription);
    const jdParams = scoreJDMatch(jdMatch);
    jdCategory = {
      category: 'jd-match',
      label: 'Job Description Match',
      score: calcCategoryScore(jdParams),
      maxScore: 100,
      parameters: jdParams,
    };
    categories.push(jdCategory);
    allParams.push(...jdParams);
  }

  // Weighted overall score with new readability weights
  let overallScore: number;
  if (jdCategory) {
    // With JD: format 0.15, structure 0.20, content 0.20, keywords 0.15, readability 0.10, jd-match 0.20
    overallScore = Math.round(
      formatCategory.score * 0.15 +
      structureCategory.score * 0.20 +
      contentCategory.score * 0.20 +
      keywordCategory.score * 0.15 +
      readabilityCategory.score * 0.10 +
      jdCategory.score * 0.20
    );
  } else {
    // Without JD: format 0.20, structure 0.25, content 0.25, keywords 0.20, readability 0.10
    overallScore = Math.round(
      formatCategory.score * 0.20 +
      structureCategory.score * 0.25 +
      contentCategory.score * 0.25 +
      keywordCategory.score * 0.20 +
      readabilityCategory.score * 0.10
    );
  }

  // Determine pass status
  const passStatus = overallScore >= 80 ? 'likely-pass' : overallScore >= 55 ? 'borderline' : 'likely-fail';

  // Top issues
  const failingParams = allParams
    .filter((p) => p.status === 'fail')
    .sort((a, b) => a.score - b.score);
  const warningParams = allParams
    .filter((p) => p.status === 'warning')
    .sort((a, b) => a.score - b.score);

  const topIssues = [
    ...failingParams.map((p) => p.details),
    ...warningParams.map((p) => p.details),
  ].slice(0, 8);

  // Generate enhanced analyses
  const recommendations = generateRecommendations(allParams, parsed, jdMatch, atsId);
  const summary = generateSummary(overallScore, passStatus, ats.name, categories, jdMatch);
  const experienceDeepDive = generateExperienceDeepDive(parsed);
  const readabilityStats = computeReadabilityStats(parsed);
  const skillsAnalysis = analyzeSkills(parsed);
  const atsTips = generateATSTips(atsId);
  const employmentGaps = detectEmploymentGaps(parsed);

  return {
    overallScore,
    passStatus,
    selectedATS: ats.name,
    categories,
    parameters: allParams,
    jdMatch,
    summary,
    topIssues,
    recommendations,
    parsedSections: parsed,
    experienceDeepDive,
    readabilityStats,
    skillsAnalysis,
    atsTips,
    employmentGaps,
  };
}

function calcCategoryScore(params: ParameterScore[]): number {
  if (params.length === 0) return 0;
  const total = params.reduce((sum, p) => sum + (p.score / p.maxScore) * 100, 0);
  return Math.round(total / params.length);
}

// ─── Format Scoring ─────────────────────────────────────────────────────
function scoreFormat(
  parsed: ParsedSections,
  fileType: 'pdf' | 'docx',
  ats: ReturnType<typeof getATSProfile>
): ParameterScore[] {
  const params: ParameterScore[] = [];

  // 1. File format
  const prefersDOCX = ats.preferredFormat === 'docx';
  const formatScore = ats.preferredFormat === 'both' ? 90 :
    (prefersDOCX && fileType === 'docx') || (ats.preferredFormat === 'pdf' && fileType === 'pdf') ? 100 :
    55;
  params.push({
    name: 'File Format',
    score: formatScore,
    maxScore: 100,
    status: formatScore >= 90 ? 'pass' : formatScore >= 60 ? 'warning' : 'fail',
    details: formatScore >= 90
      ? `${fileType.toUpperCase()} format is compatible with ${ats.name}`
      : `${ats.name} prefers ${ats.preferredFormat.toUpperCase()} format. Your ${fileType.toUpperCase()} may have reduced parsing accuracy`,
    category: 'format',
    suggestions: formatScore < 90 ? [`Consider converting your resume to ${ats.preferredFormat.toUpperCase()} format for better compatibility with ${ats.name}`] : [],
    impact: 'medium',
  });

  // 2. Text extractability — graduated scoring
  const wc = parsed.wordCount;
  const textScore = wc >= 300 ? 100 : wc >= 150 ? 75 : wc >= 50 ? 50 : 15;
  params.push({
    name: 'Text Extractability',
    score: textScore,
    maxScore: 100,
    status: textScore >= 90 ? 'pass' : textScore >= 60 ? 'warning' : 'fail',
    details: wc >= 300
      ? `Extracted ${wc} words — sufficient content for ATS parsing`
      : wc >= 50
      ? `Only extracted ${wc} words. Resumes with more content score better in ATS systems`
      : `Very little text extracted (${wc} words). Your resume may be image-based or have non-selectable text`,
    category: 'format',
    suggestions: textScore < 90 ? ['Ensure your resume has enough text content (300+ words). Avoid image-based or heavily designed resumes that ATS cannot read'] : [],
    impact: 'medium',
  });

  // 3. Special characters
  const specialCharCount = (parsed.rawText.match(/[^\x00-\x7F]/g) || []).length;
  const specialCharRatio = specialCharCount / Math.max(parsed.rawText.length, 1);
  const specialScore = specialCharRatio < 0.005 ? 90 : specialCharRatio < 0.02 ? 70 : specialCharRatio < 0.05 ? 50 : 30;
  params.push({
    name: 'Character Encoding',
    score: specialScore,
    maxScore: 100,
    status: specialScore >= 80 ? 'pass' : specialScore >= 60 ? 'warning' : 'fail',
    details: specialScore >= 80
      ? 'Minimal special characters — good ATS compatibility'
      : `Found ${specialCharCount} non-standard characters that may cause ATS parsing issues`,
    category: 'format',
    suggestions: specialScore < 80 ? ['Replace special characters (curly quotes, em dashes, bullets) with standard ASCII equivalents', 'Avoid using symbols like decorative characters'] : [],
    impact: 'medium',
  });

  // 4. Table/column detection
  const hasTabularData = /\t{2,}/.test(parsed.rawText) || /\s{4,}\S+\s{4,}\S+/.test(parsed.rawText);
  const multiColumnHint = parsed.rawText.split('\n').some((line) => {
    const segments = line.split(/\s{5,}/).filter((s) => s.trim().length > 5);
    return segments.length >= 2;
  });
  const tableScore = hasTabularData || multiColumnHint ? 35 : 85;
  params.push({
    name: 'Layout Simplicity',
    score: tableScore,
    maxScore: 100,
    status: tableScore >= 80 ? 'pass' : tableScore >= 50 ? 'warning' : 'fail',
    details: tableScore >= 80
      ? 'Single-column layout detected — good for ATS parsing'
      : 'Possible tables or multi-column layout detected. Most ATS systems cannot parse multi-column resumes correctly',
    category: 'format',
    suggestions: tableScore < 80 ? ['Use a single-column layout for maximum ATS compatibility', 'Avoid tables, text boxes, and columns — use standard paragraphs and bullet points instead'] : [],
    impact: 'medium',
  });

  // 5. Appropriate length
  const wordCount = parsed.wordCount;
  const lengthScore = wordCount >= 300 && wordCount <= 900 ? 95 :
    wordCount >= 200 && wordCount <= 1200 ? 80 :
    wordCount >= 100 && wordCount <= 1500 ? 60 :
    wordCount < 100 ? 20 : 50;
  params.push({
    name: 'Resume Length',
    score: lengthScore,
    maxScore: 100,
    status: lengthScore >= 80 ? 'pass' : lengthScore >= 50 ? 'warning' : 'fail',
    details: wordCount < 100
      ? `Resume is very short (${wordCount} words). ATS systems need sufficient content to parse and rank`
      : wordCount > 1500
      ? `Resume is quite long (${wordCount} words). Consider condensing to 1-2 pages for better processing`
      : `Resume length is ${wordCount >= 300 ? 'good' : 'acceptable'} (${wordCount} words)`,
    category: 'format',
    suggestions: wordCount < 200 ? ['Add more detail to your experience and skills sections — aim for 300-900 words'] :
      wordCount > 1500 ? ['Condense your resume to 1-2 pages. Focus on the most relevant and recent experience'] : [],
    impact: 'medium',
  });

  // 6. Header/footer issues
  const hasPageNumbers = /page\s+\d|^\d+\s*$/im.test(parsed.rawText);
  const headerFooterScore = hasPageNumbers ? 60 : 85;
  params.push({
    name: 'Headers & Footers',
    score: headerFooterScore,
    maxScore: 100,
    status: headerFooterScore >= 80 ? 'pass' : 'warning',
    details: headerFooterScore >= 80
      ? 'No problematic headers or footers detected'
      : 'Page numbers or headers/footers detected. Some ATS systems misparse content in headers and footers',
    category: 'format',
    suggestions: headerFooterScore < 80 ? ['Place all important information in the main body, not in headers or footers', 'Remove page numbers if present'] : [],
    impact: 'medium',
  });

  return params;
}

// ─── Structure Scoring ──────────────────────────────────────────────────
function scoreStructure(parsed: ParsedSections): ParameterScore[] {
  const params: ParameterScore[] = [];

  // 1. Contact information
  const ci = parsed.contactInfo;
  const contactFields = [ci.hasName, ci.hasEmail, ci.hasPhone, ci.hasLocation].filter(Boolean).length;
  const contactScore = contactFields === 4 ? 100 : contactFields === 3 ? 75 : contactFields === 2 ? 45 : 15;
  const missingContact: string[] = [];
  if (!ci.hasName) missingContact.push('name');
  if (!ci.hasEmail) missingContact.push('email');
  if (!ci.hasPhone) missingContact.push('phone number');
  if (!ci.hasLocation) missingContact.push('location');
  params.push({
    name: 'Contact Information',
    score: contactScore,
    maxScore: 100,
    status: contactScore >= 90 ? 'pass' : contactScore >= 60 ? 'warning' : 'fail',
    details: contactScore >= 90
      ? 'All essential contact information detected (name, email, phone, location)'
      : `Missing contact details: ${missingContact.join(', ')}`,
    category: 'structure',
    suggestions: missingContact.length > 0
      ? [`Add your ${missingContact.join(', ')} to the top of your resume`]
      : [],
    impact: 'critical',
  });

  // 2. LinkedIn profile
  const linkedInScore = ci.hasLinkedIn ? 90 : 50;
  params.push({
    name: 'LinkedIn Profile',
    score: linkedInScore,
    maxScore: 100,
    status: linkedInScore >= 80 ? 'pass' : 'warning',
    details: ci.hasLinkedIn
      ? 'LinkedIn profile URL detected'
      : 'No LinkedIn profile URL found. Many recruiters and ATS systems use LinkedIn as a verification source',
    category: 'structure',
    suggestions: !ci.hasLinkedIn ? ['Add your LinkedIn profile URL (linkedin.com/in/yourname) to your contact section'] : [],
    impact: 'high',
  });

  // 3. Professional summary
  const hasSummary = parsed.summary && parsed.summary.length > 30;
  const summaryScore = hasSummary
    ? (parsed.summary!.length > 100 ? 95 : 70)
    : 20;
  params.push({
    name: 'Professional Summary',
    score: summaryScore,
    maxScore: 100,
    status: summaryScore >= 80 ? 'pass' : summaryScore >= 50 ? 'warning' : 'fail',
    details: hasSummary
      ? 'Professional summary section detected'
      : 'No professional summary or objective found. A keyword-rich summary at the top is critical for ATS matching',
    category: 'structure',
    suggestions: !hasSummary
      ? ['Add a 2-4 sentence professional summary at the top of your resume with your key qualifications and target role keywords']
      : parsed.summary && parsed.summary.length < 100
      ? ['Expand your professional summary to include more relevant keywords and key achievements']
      : [],
    impact: 'high',
  });

  // 4. Work experience section
  const expCount = parsed.experience.length;
  const expScore = expCount >= 3 ? 95 : expCount === 2 ? 80 : expCount === 1 ? 60 : 10;
  params.push({
    name: 'Work Experience Section',
    score: expScore,
    maxScore: 100,
    status: expScore >= 80 ? 'pass' : expScore >= 50 ? 'warning' : 'fail',
    details: expCount > 0
      ? `Found ${expCount} experience ${expCount === 1 ? 'entry' : 'entries'}${expCount < 2 ? ' — most ATS systems expect 2-4 roles' : ''}`
      : 'No work experience section detected. This is a critical section for ATS parsing',
    category: 'structure',
    suggestions: expCount === 0
      ? ['Add a clearly labeled "Experience" or "Work Experience" section']
      : expCount < 2
      ? ['Consider adding more work experience entries including internships, freelance, or volunteer work']
      : [],
    impact: 'critical',
  });

  // 5. Education section
  const eduCount = parsed.education.length;
  const eduScore = eduCount > 0 ? (parsed.education.some((e) => e.hasDegree) ? 90 : 65) : 25;
  params.push({
    name: 'Education Section',
    score: eduScore,
    maxScore: 100,
    status: eduScore >= 80 ? 'pass' : eduScore >= 50 ? 'warning' : 'fail',
    details: eduCount > 0
      ? `Found ${eduCount} education ${eduCount === 1 ? 'entry' : 'entries'}`
      : 'No education section detected. Most ATS systems flag resumes without education',
    category: 'structure',
    suggestions: eduCount === 0 ? ['Add a clearly labeled "Education" section with your degrees and institutions'] : [],
    impact: 'high',
  });

  // 6. Skills section
  const skillCount = parsed.skills.length;
  const skillsScore = skillCount >= 10 ? 95 : skillCount >= 6 ? 80 : skillCount >= 3 ? 60 : skillCount > 0 ? 40 : 15;
  params.push({
    name: 'Skills Section',
    score: skillsScore,
    maxScore: 100,
    status: skillsScore >= 80 ? 'pass' : skillsScore >= 50 ? 'warning' : 'fail',
    details: skillCount > 0
      ? `Found ${skillCount} skills listed${skillCount < 6 ? ' — aim for 8-15 relevant skills' : ''}`
      : 'No dedicated skills section found. A skills section is crucial for ATS keyword matching',
    category: 'structure',
    suggestions: skillCount < 6
      ? ['Add a "Skills" or "Technical Skills" section with 8-15 relevant competencies. List both technical and domain-specific skills']
      : [],
    impact: 'high',
  });

  // 7. Standard section headings
  const foundStandard = STANDARD_SECTIONS.filter((s) => {
    const regex = new RegExp(`(^|\\n)\\s*${s}\\s*[:\\-–—]?\\s*(\\n|$)`, 'im');
    return regex.test(parsed.rawText);
  });
  const headingScore = foundStandard.length >= 4 ? 90 : foundStandard.length >= 3 ? 75 : foundStandard.length >= 2 ? 55 : 25;
  params.push({
    name: 'Standard Section Headings',
    score: headingScore,
    maxScore: 100,
    status: headingScore >= 80 ? 'pass' : headingScore >= 50 ? 'warning' : 'fail',
    details: foundStandard.length >= 4
      ? `Using ${foundStandard.length} standard section headings — good for ATS recognition`
      : `Only ${foundStandard.length} standard section headings detected. Use standard labels like "Experience", "Education", "Skills"`,
    category: 'structure',
    suggestions: headingScore < 80 ? ['Use standard section headings: "Experience", "Education", "Skills", "Summary", "Certifications"', 'Avoid creative headings like "Where I\'ve Been" or "What I Know" — ATS systems cannot recognize them'] : [],
    impact: 'high',
  });

  // 8. Date consistency
  const dateFormats = {
    mmyyyy: (parsed.rawText.match(/\b\d{2}\/\d{4}\b/g) || []).length,
    monthYear: (parsed.rawText.match(/\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}\b/gi) || []).length,
    yearOnly: (parsed.rawText.match(/(?<!\d\/)\b(?:19|20)\d{2}\b(?!\/\d)/g) || []).length,
    mmddyyyy: (parsed.rawText.match(/\b\d{2}\/\d{2}\/\d{4}\b/g) || []).length,
  };
  const usedFormats = Object.values(dateFormats).filter((c) => c > 0).length;
  const dateScore = usedFormats <= 1 ? 90 : usedFormats === 2 ? 70 : 45;
  params.push({
    name: 'Date Format Consistency',
    score: dateScore,
    maxScore: 100,
    status: dateScore >= 80 ? 'pass' : dateScore >= 60 ? 'warning' : 'fail',
    details: dateScore >= 80
      ? 'Date formats are consistent throughout the resume'
      : 'Multiple date formats detected. Inconsistent dates can confuse ATS parsers',
    category: 'structure',
    suggestions: dateScore < 80 ? ['Use one consistent date format throughout your resume (e.g., "Jan 2020" or "01/2020")'] : [],
    impact: 'high',
  });

  return params;
}

// ─── Content Scoring ────────────────────────────────────────────────────
function scoreContent(parsed: ParsedSections): ParameterScore[] {
  const params: ParameterScore[] = [];
  const textLower = parsed.rawText.toLowerCase();

  // 1. Action verbs — using stem matching
  const actionVerbCount = countActionVerbs(textLower);
  const actionVerbScore = actionVerbCount >= 15 ? 95 : actionVerbCount >= 10 ? 85 :
    actionVerbCount >= 6 ? 70 : actionVerbCount >= 3 ? 50 : actionVerbCount >= 1 ? 30 : 10;
  params.push({
    name: 'Action Verbs',
    score: actionVerbScore,
    maxScore: 100,
    status: actionVerbScore >= 80 ? 'pass' : actionVerbScore >= 50 ? 'warning' : 'fail',
    details: actionVerbCount >= 10
      ? `Strong use of ${actionVerbCount} action verbs — improves ATS ranking`
      : `Found ${actionVerbCount} action verbs. Use 10+ strong verbs like "Developed", "Managed", "Increased", "Designed"`,
    category: 'content',
    suggestions: actionVerbScore < 80 ? ['Start each bullet point with a strong action verb (past tense for previous roles, present for current)', 'Examples: Developed, Implemented, Managed, Increased, Designed, Streamlined, Delivered'] : [],
    impact: 'high',
  });

  // 2. Quantified achievements
  const quantPatterns = [
    /\d+\s*%/g,
    /\$[\d,]+\.?\d*/g,
    /\d+\s*\+?\s*(?:years?|months?|clients?|projects?|people|employees|users|customers|million|billion|thousand)\b/gi,
    /(?:increased|decreased|reduced|improved|grew|saved|generated|managed|led|handled)\s+.*?\d+/gi,
    /\d+\s*(?:x|times)\b/gi,
  ];
  let quantCount = 0;
  for (const pat of quantPatterns) {
    quantCount += (parsed.rawText.match(pat) || []).length;
  }
  // Avoid double counting "3 years" as both quantity and experience
  const uniqueQuant = Math.min(quantCount, 20);
  const quantScore = uniqueQuant >= 6 ? 95 : uniqueQuant >= 4 ? 80 :
    uniqueQuant >= 2 ? 60 : uniqueQuant >= 1 ? 40 : 10;
  params.push({
    name: 'Quantified Achievements',
    score: quantScore,
    maxScore: 100,
    status: quantScore >= 80 ? 'pass' : quantScore >= 50 ? 'warning' : 'fail',
    details: uniqueQuant >= 6
      ? `Found ${uniqueQuant} quantified achievements — excellent for ATS AI scoring`
      : `Found only ${uniqueQuant} quantified results. Numbers and metrics significantly boost ATS ranking`,
    category: 'content',
    suggestions: quantScore < 80 ? ['Add specific numbers: "Increased revenue by 25%", "Managed team of 12", "Reduced costs by $50K"', 'ATS AI models rank metric-rich resumes significantly higher'] : [],
    impact: 'high',
  });

  // 3. Bullet points usage
  const bulletCount = (parsed.rawText.match(/^[\s]*[•\-\*▪▸►⦿◦‣·→]\s/gm) || []).length;
  const bulletScore = bulletCount >= 10 ? 95 : bulletCount >= 6 ? 80 :
    bulletCount >= 3 ? 60 : bulletCount >= 1 ? 40 : 15;
  params.push({
    name: 'Bullet Points Usage',
    score: bulletScore,
    maxScore: 100,
    status: bulletScore >= 80 ? 'pass' : bulletScore >= 50 ? 'warning' : 'fail',
    details: bulletCount >= 6
      ? `Good use of bullet points (${bulletCount} found) — easy for ATS to parse`
      : `Found ${bulletCount} bullet points. Bullet-pointed content is much easier for ATS to parse than paragraphs`,
    category: 'content',
    suggestions: bulletScore < 80 ? ['Use bullet points for responsibilities and achievements. Aim for 3-5 bullets per role', 'Use standard bullet characters (-, *, or •)'] : [],
    impact: 'high',
  });

  // 4. Experience completeness
  if (parsed.experience.length > 0) {
    const total = parsed.experience.length;
    const withDates = parsed.experience.filter((e) => e.hasDates).length;
    const withTitles = parsed.experience.filter((e) => e.hasTitle).length;
    const withBullets = parsed.experience.filter((e) => e.bulletPoints >= 2).length;
    const withMetrics = parsed.experience.filter((e) => e.hasQuantifiedResults).length;

    const dateR = withDates / total;
    const titleR = withTitles / total;
    const bulletR = withBullets / total;
    const metricR = withMetrics / total;

    // Weighted: dates and titles are most important
    const expCompleteScore = Math.round(
      (dateR * 35 + titleR * 30 + bulletR * 20 + metricR * 15)
    );
    params.push({
      name: 'Experience Entry Quality',
      score: expCompleteScore,
      maxScore: 100,
      status: expCompleteScore >= 75 ? 'pass' : expCompleteScore >= 50 ? 'warning' : 'fail',
      details: expCompleteScore >= 75
        ? 'Experience entries are well-structured with titles, dates, and details'
        : `Issues: ${withDates}/${total} have dates, ${withTitles}/${total} have titles, ${withBullets}/${total} have bullet points, ${withMetrics}/${total} have metrics`,
      category: 'content',
      suggestions: expCompleteScore < 75 ? [
        'Each experience entry should have: Job Title, Company Name, Date Range, and 3-5 bullet points',
        'Include at least one quantified achievement per role',
      ] : [],
      impact: 'high',
    });
  } else {
    params.push({
      name: 'Experience Entry Quality',
      score: 0,
      maxScore: 100,
      status: 'fail',
      details: 'No experience entries to evaluate',
      category: 'content',
      suggestions: ['Add work experience with job titles, companies, dates, and achievements'],
      impact: 'high',
    });
  }

  // 5. Education completeness
  if (parsed.education.length > 0) {
    const total = parsed.education.length;
    const withDegree = parsed.education.filter((e) => e.hasDegree).length;
    const withYear = parsed.education.filter((e) => e.hasYear).length;
    const withInst = parsed.education.filter((e) => e.hasInstitution).length;

    const eduCompleteScore = Math.round(
      ((withDegree / total) * 40 + (withInst / total) * 30 + (withYear / total) * 30)
    );
    params.push({
      name: 'Education Completeness',
      score: eduCompleteScore,
      maxScore: 100,
      status: eduCompleteScore >= 75 ? 'pass' : eduCompleteScore >= 50 ? 'warning' : 'fail',
      details: eduCompleteScore >= 75
        ? 'Education entries include degree, institution, and year'
        : `Education details incomplete: ${withDegree}/${total} have degree, ${withInst}/${total} have institution, ${withYear}/${total} have year`,
      category: 'content',
      suggestions: eduCompleteScore < 75 ? ['Include degree name, field of study, institution name, and graduation year for each education entry'] : [],
      impact: 'high',
    });
  }

  // 6. Strong language (no filler/weak phrases)
  const fillerPhrases = ['responsible for', 'duties included', 'helped with', 'assisted in', 'was responsible', 'worked on', 'tasked with', 'in charge of', 'dealt with'];
  const fillerCount = fillerPhrases.filter((p) => textLower.includes(p)).length;
  const fillerScore = fillerCount === 0 ? 85 : fillerCount <= 1 ? 65 : fillerCount <= 3 ? 40 : 20;
  params.push({
    name: 'Strong Language',
    score: fillerScore,
    maxScore: 100,
    status: fillerScore >= 80 ? 'pass' : fillerScore >= 50 ? 'warning' : 'fail',
    details: fillerCount === 0
      ? 'No weak or filler phrases detected — good ATS signal'
      : `Found ${fillerCount} weak phrases ("responsible for", "helped with", etc.). These reduce ATS ranking`,
    category: 'content',
    suggestions: fillerScore < 80 ? [
      'Replace "Responsible for managing..." with "Managed..."',
      'Replace "Helped with..." with "Contributed to..." or "Drove..."',
      'Use direct action verbs instead of passive or vague descriptions',
    ] : [],
    impact: 'high',
  });

  // 7. Certifications
  const certScore = parsed.certifications.length >= 2 ? 90 :
    parsed.certifications.length === 1 ? 75 : 45;
  params.push({
    name: 'Certifications & Credentials',
    score: certScore,
    maxScore: 100,
    status: certScore >= 80 ? 'pass' : certScore >= 60 ? 'warning' : 'fail',
    details: parsed.certifications.length > 0
      ? `Found ${parsed.certifications.length} certification(s) — these boost ATS scoring significantly`
      : 'No certifications found. Relevant certifications can significantly improve ATS ranking for specialized roles',
    category: 'content',
    suggestions: certScore < 80 ? ['If you have certifications (AWS, PMP, CPA, Google, etc.), add a dedicated "Certifications" section'] : [],
    impact: 'high',
  });

  return params;
}

// ─── Keyword Scoring ────────────────────────────────────────────────────
function scoreKeywords(parsed: ParsedSections): ParameterScore[] {
  const params: ParameterScore[] = [];
  const textLower = parsed.rawText.toLowerCase();

  // 1. Hard skills density — use word boundary matching
  const foundHardSkills = HARD_SKILLS_COMMON.filter((s) => {
    if (FALSE_POSITIVE_SKILLS.has(s)) return false;
    if (s.length <= 3) {
      return new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(parsed.rawText);
    }
    return textLower.includes(s.toLowerCase());
  });
  const hardSkillScore = foundHardSkills.length >= 12 ? 90 : foundHardSkills.length >= 8 ? 75 :
    foundHardSkills.length >= 5 ? 60 : foundHardSkills.length >= 2 ? 40 : 15;
  params.push({
    name: 'Hard Skills Coverage',
    score: hardSkillScore,
    maxScore: 100,
    status: hardSkillScore >= 75 ? 'pass' : hardSkillScore >= 50 ? 'warning' : 'fail',
    details: `Found ${foundHardSkills.length} industry-relevant hard skills/technologies${foundHardSkills.length < 8 ? ' — aim for 8+' : ''}`,
    category: 'keywords',
    suggestions: hardSkillScore < 75 ? ['Add specific technical skills, tools, and technologies relevant to your target role', 'Include both abbreviated and full forms (e.g., "JavaScript (JS)", "Search Engine Optimization (SEO)")'] : [],
    impact: 'high',
  });

  // 2. Soft skills presence
  const foundSoftSkills = SOFT_SKILLS.filter((s) => textLower.includes(s.toLowerCase()));
  const softSkillScore = foundSoftSkills.length >= 5 ? 85 : foundSoftSkills.length >= 3 ? 70 :
    foundSoftSkills.length >= 1 ? 50 : 25;
  params.push({
    name: 'Soft Skills Coverage',
    score: softSkillScore,
    maxScore: 100,
    status: softSkillScore >= 75 ? 'pass' : softSkillScore >= 50 ? 'warning' : 'fail',
    details: `Found ${foundSoftSkills.length} soft skills mentioned${foundSoftSkills.length < 3 ? ' — add more within your experience descriptions' : ''}`,
    category: 'keywords',
    suggestions: softSkillScore < 75 ? ['Incorporate soft skills naturally into your experience descriptions', 'Mention skills like "leadership", "collaboration", "problem-solving" in context of achievements'] : [],
    impact: 'high',
  });

  // 3. Keyword variety (unique meaningful words vs total)
  const meaningfulWords = textLower
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about', 'they', 'been', 'their', 'what', 'when', 'which', 'more', 'also', 'than'].includes(w));
  const uniqueWords = new Set(meaningfulWords);
  const varietyRatio = meaningfulWords.length > 0 ? uniqueWords.size / meaningfulWords.length : 0;
  const varietyScore = varietyRatio >= 0.55 ? 85 : varietyRatio >= 0.40 ? 70 :
    varietyRatio >= 0.25 ? 55 : 35;
  params.push({
    name: 'Keyword Variety',
    score: varietyScore,
    maxScore: 100,
    status: varietyScore >= 75 ? 'pass' : varietyScore >= 50 ? 'warning' : 'fail',
    details: varietyScore >= 75
      ? 'Good vocabulary diversity — natural and not repetitive'
      : 'Your resume has low vocabulary diversity. Vary your language to demonstrate breadth of expertise',
    category: 'keywords',
    suggestions: varietyScore < 75 ? ['Use varied terminology and synonyms instead of repeating the same words', 'Show breadth of knowledge through diverse industry terms'] : [],
    impact: 'high',
  });

  // 4. Industry terminology
  const industryTerms = [
    'roi', 'kpi', 'okr', 'p&l', 'revenue', 'market share', 'stakeholder',
    'pipeline', 'sprint', 'roadmap', 'deployment', 'architecture', 'scalable',
    'cross-functional', 'go-to-market', 'user experience', 'conversion',
    'retention', 'churn', 'acquisition', 'engagement', 'optimization',
    'compliance', 'governance', 'audit', 'regulatory', 'sla', 'saas',
    'b2b', 'b2c', 'api', 'sdk', 'infrastructure', 'cloud', 'data-driven',
    'agile', 'lean', 'six sigma', 'scrum', 'kanban', 'waterfall',
    'digital transformation', 'machine learning', 'automation',
  ];
  const foundIndustry = industryTerms.filter((t) => textLower.includes(t));
  const industryScore = foundIndustry.length >= 6 ? 90 : foundIndustry.length >= 4 ? 75 :
    foundIndustry.length >= 2 ? 55 : foundIndustry.length >= 1 ? 40 : 20;
  params.push({
    name: 'Industry Terminology',
    score: industryScore,
    maxScore: 100,
    status: industryScore >= 75 ? 'pass' : industryScore >= 50 ? 'warning' : 'fail',
    details: `Found ${foundIndustry.length} industry-standard terms${foundIndustry.length < 4 ? '. ATS AI ranks resumes higher with standard industry language' : ''}`,
    category: 'keywords',
    suggestions: industryScore < 75 ? ['Use industry-standard terminology and acronyms relevant to your field', 'Include terms commonly found in job postings for your target roles (ROI, KPI, pipeline, etc.)'] : [],
    impact: 'high',
  });

  // 5. Spelling of key terms
  const commonMisspellings: Record<string, string> = {
    'managment': 'management', 'developement': 'development', 'responsibile': 'responsible',
    'acheived': 'achieved', 'enviroment': 'environment', 'implemeted': 'implemented',
    'succesful': 'successful', 'expereince': 'experience', 'recieved': 'received',
    'bussiness': 'business', 'communcation': 'communication', 'anaylsis': 'analysis',
    'proffesional': 'professional', 'organzation': 'organization', 'liason': 'liaison',
    'seperate': 'separate', 'occured': 'occurred', 'reccomend': 'recommend',
    'definitly': 'definitely', 'accomodate': 'accommodate', 'calender': 'calendar',
    'priviledge': 'privilege', 'independant': 'independent', 'occurence': 'occurrence',
    'maintainance': 'maintenance', 'neccessary': 'necessary', 'refered': 'referred',
    'acheive': 'achieve', 'agressive': 'aggressive', 'aquire': 'acquire',
    'collabaration': 'collaboration', 'efficency': 'efficiency',
  };
  const misspelled = Object.entries(commonMisspellings)
    .filter(([wrong]) => textLower.includes(wrong))
    .map(([wrong, right]) => `"${wrong}" should be "${right}"`);
  const spellingScore = misspelled.length === 0 ? 85 : misspelled.length <= 1 ? 55 : 25;
  params.push({
    name: 'Spelling Accuracy',
    score: spellingScore,
    maxScore: 100,
    status: spellingScore >= 80 ? 'pass' : spellingScore >= 50 ? 'warning' : 'fail',
    details: misspelled.length === 0
      ? 'No common misspellings detected in key terms'
      : `Found ${misspelled.length} potential misspelling(s): ${misspelled.join('; ')}`,
    category: 'keywords',
    suggestions: misspelled.length > 0 ? ['Fix the detected misspellings — some ATS systems penalize resumes with errors', 'Run a spell checker before submitting'] : [],
    impact: 'high',
  });

  return params;
}

// ─── Readability Scoring (NEW) ──────────────────────────────────────────
function scoreReadability(parsed: ParsedSections): ParameterScore[] {
  const params: ParameterScore[] = [];
  const text = parsed.rawText;
  const stats = computeReadabilityStats(parsed);

  // 1. Sentence Length
  const avgLen = stats.avgSentenceLength;
  const sentLenScore = (avgLen >= 15 && avgLen <= 25) ? 90 :
    (avgLen >= 10 && avgLen <= 30) ? 75 :
    (avgLen >= 5 && avgLen <= 35) ? 55 : 30;
  params.push({
    name: 'Sentence Length',
    score: sentLenScore,
    maxScore: 100,
    status: sentLenScore >= 80 ? 'pass' : sentLenScore >= 50 ? 'warning' : 'fail',
    details: sentLenScore >= 80
      ? `Average sentence length is ${avgLen.toFixed(1)} words — ideal for ATS NLP processing`
      : avgLen > 25
      ? `Average sentence length is ${avgLen.toFixed(1)} words — too long for ATS NLP. Aim for 15-25 words`
      : `Average sentence length is ${avgLen.toFixed(1)} words — ${avgLen < 10 ? 'very short, add more detail' : 'could use more concise writing'}`,
    category: 'readability',
    suggestions: sentLenScore < 80
      ? avgLen > 25
        ? ['Break long sentences into shorter, focused statements', 'Each bullet point should convey one key achievement']
        : ['Add more detail to your bullet points while keeping them under 25 words']
      : [],
    impact: 'medium',
  });

  // 2. Passive Voice
  const passiveCount = stats.passiveVoiceCount;
  const passiveScore = passiveCount === 0 ? 90 : passiveCount <= 2 ? 75 : passiveCount <= 3 ? 60 : passiveCount <= 5 ? 40 : 20;
  params.push({
    name: 'Passive Voice',
    score: passiveScore,
    maxScore: 100,
    status: passiveScore >= 80 ? 'pass' : passiveScore >= 50 ? 'warning' : 'fail',
    details: passiveCount === 0
      ? 'No passive voice constructions detected — strong active writing'
      : passiveCount <= 3
      ? `Found ${passiveCount} passive voice construction(s) — try to reduce to 0`
      : `Found ${passiveCount} passive voice constructions ("was managed", "were created"). Active voice scores better in ATS`,
    category: 'readability',
    suggestions: passiveCount > 3 ? [
      'Replace passive constructions with active voice: "Was managed by" becomes "Managed"',
      'Start sentences with action verbs for stronger ATS signal',
    ] : passiveCount > 0 ? [
      'Consider rewriting passive constructions to use active voice for stronger impact',
    ] : [],
    impact: 'medium',
  });

  // 3. Verb Tense Consistency
  const tenseIssueCount = stats.verbTenseIssues.length;
  const tenseScore = tenseIssueCount === 0 ? 90 : tenseIssueCount <= 1 ? 70 : tenseIssueCount <= 3 ? 50 : 30;
  params.push({
    name: 'Verb Tense Consistency',
    score: tenseScore,
    maxScore: 100,
    status: tenseScore >= 80 ? 'pass' : tenseScore >= 50 ? 'warning' : 'fail',
    details: tenseIssueCount === 0
      ? 'Verb tenses are consistent — current role uses present tense, past roles use past tense'
      : `Found ${tenseIssueCount} verb tense inconsistenc${tenseIssueCount === 1 ? 'y' : 'ies'}. Current roles should use present tense, past roles past tense`,
    category: 'readability',
    suggestions: tenseIssueCount > 0
      ? ['Use present tense for your current role ("Manage", "Lead") and past tense for previous roles ("Managed", "Led")']
      : [],
    impact: 'medium',
  });

  // 4. Repetition
  const repetitions = stats.repetitions;
  const repScore = repetitions.length === 0 ? 90 : repetitions.length <= 2 ? 65 : repetitions.length <= 4 ? 45 : 25;
  params.push({
    name: 'Word Repetition',
    score: repScore,
    maxScore: 100,
    status: repScore >= 80 ? 'pass' : repScore >= 50 ? 'warning' : 'fail',
    details: repetitions.length === 0
      ? 'No excessive word repetition detected'
      : `Found ${repetitions.length} word(s) repeated 5+ times: ${repetitions.map(r => `"${r.word}" (${r.count}x)`).join(', ')}`,
    category: 'readability',
    suggestions: repetitions.length > 0
      ? ['Use synonyms and varied vocabulary to avoid repeating the same words', `Consider replacing overused words: ${repetitions.map(r => r.word).join(', ')}`]
      : [],
    impact: 'medium',
  });

  // 5. Reading Level (Flesch-like)
  const level = stats.readingLevel;
  const readingScore = level === 'Easy' ? 90 : level === 'Moderate' ? 75 : 45;
  params.push({
    name: 'Reading Level',
    score: readingScore,
    maxScore: 100,
    status: readingScore >= 80 ? 'pass' : readingScore >= 50 ? 'warning' : 'fail',
    details: readingScore >= 80
      ? `Reading level is "${level}" — optimal for ATS parsing and recruiter scanning`
      : `Reading level is "${level}" — ${level === 'Complex' ? 'simplify language for better ATS NLP processing' : 'slightly complex but acceptable'}`,
    category: 'readability',
    suggestions: readingScore < 75
      ? ['Use shorter words and sentences for better readability', 'Avoid jargon-heavy sentences unless they are standard industry terms', 'Aim for clear, direct statements']
      : [],
    impact: 'medium',
  });

  return params;
}

// ─── Readability Stats Computation ──────────────────────────────────────
function computeReadabilityStats(parsed: ParsedSections): ReadabilityStats {
  const text = parsed.rawText;

  // Split into sentences (handle bullet points, periods, semicolons)
  const sentences = text
    .split(/[.!?;]\s+|\n/)
    .map((s) => s.replace(/^[\s•\-\*▪▸►⦿◦‣·→]+/, '').trim())
    .filter((s) => s.length > 5);

  // Average sentence length
  const sentenceLengths = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  const avgSentenceLength = sentenceLengths.length > 0
    ? sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length
    : 0;

  // Long sentences (> 30 words)
  const longSentences = sentenceLengths.filter((l) => l > 30).length;

  // Average word length
  const allWords = text.split(/\s+/).filter((w) => w.length > 0);
  const avgWordLength = allWords.length > 0
    ? allWords.reduce((sum, w) => sum + w.replace(/[^a-zA-Z]/g, '').length, 0) / allWords.length
    : 0;

  // Reading level (simplified Flesch-like: based on avg word length and avg sentence length)
  // Lower avg word length + lower avg sentence length = easier
  let readingLevel: 'Easy' | 'Moderate' | 'Complex';
  if (avgWordLength <= 5 && avgSentenceLength <= 20) {
    readingLevel = 'Easy';
  } else if (avgWordLength <= 6.5 && avgSentenceLength <= 30) {
    readingLevel = 'Moderate';
  } else {
    readingLevel = 'Complex';
  }

  // Passive voice count
  let passiveVoiceCount = 0;
  for (const pattern of PASSIVE_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) passiveVoiceCount += matches.length;
  }

  // Verb tense issues (check experience entries)
  const verbTenseIssues: VerbTenseIssue[] = [];
  for (const entry of parsed.experience) {
    const isPresentRole = entry.endYear === 'present' || /present|current|ongoing/i.test(entry.text);
    const bullets = entry.text
      .split('\n')
      .map((l) => l.replace(/^[\s•\-\*▪▸►⦿◦‣·→]+/, '').trim())
      .filter((l) => l.length > 10);

    for (const bullet of bullets) {
      const firstWord = bullet.split(/\s+/)[0]?.toLowerCase() || '';
      if (firstWord.length < 3) continue;

      if (isPresentRole) {
        // Current role: check for past tense verbs (ending in -ed) when they should be present
        if (/^(managed|developed|created|implemented|designed|led|built|delivered|increased|reduced|improved|organized|coordinated|launched|established|directed|achieved|executed|produced|maintained|generated|negotiated|facilitated|streamlined|automated|optimized|transformed|resolved|consolidated|restructured|introduced)$/i.test(firstWord)) {
          verbTenseIssues.push({
            text: bullet.substring(0, 60),
            issue: `Current role uses past tense "${firstWord}" — should use present tense`,
          });
        }
      } else {
        // Past role: check for present tense
        if (/^(manage|develop|create|implement|design|lead|build|deliver|increase|reduce|improve|organize|coordinate|launch|establish|direct|achieve|execute|produce|maintain|generate|negotiate|facilitate|streamline|automate|optimize|transform|resolve|consolidate|restructure|introduce)$/i.test(firstWord)) {
          verbTenseIssues.push({
            text: bullet.substring(0, 60),
            issue: `Past role uses present tense "${firstWord}" — should use past tense`,
          });
        }
      }
    }
  }

  // Repetition detection (words repeated 5+ times, excluding common words)
  const wordCounts = new Map<string, number>();
  const words = text.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g, '')).filter((w) => w.length > 3);
  for (const word of words) {
    if (COMMON_WORDS.has(word)) continue;
    wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
  }
  const repetitions: RepetitionIssue[] = [];
  wordCounts.forEach((count, word) => {
    if (count >= 5) {
      repetitions.push({ word, count });
    }
  });
  repetitions.sort((a, b) => b.count - a.count);

  return {
    avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
    avgWordLength: Math.round(avgWordLength * 10) / 10,
    longSentences,
    readingLevel,
    passiveVoiceCount,
    verbTenseIssues: verbTenseIssues.slice(0, 10),
    repetitions: repetitions.slice(0, 10),
  };
}

// ─── Experience Deep Dive ───────────────────────────────────────────────
function generateExperienceDeepDive(parsed: ParsedSections): ExperienceDeepDive[] {
  return parsed.experience.map((entry) => {
    const lines = entry.text.split('\n').filter((l) => l.trim());
    const firstLine = lines[0] || '';

    // Extract title, company, date range from the entry
    const title = extractTitleFromEntry(entry, firstLine);
    const company = extractCompanyFromEntry(entry, firstLine);
    const dateRange = extractDateRangeFromEntry(entry);

    // Bullet lines (lines starting with bullet characters)
    const bulletLines = lines
      .map((l) => l.replace(/^[\s•\-\*▪▸►⦿◦‣·→]+/, '').trim())
      .filter((l) => l.length > 10 && l !== firstLine.trim());

    // Checks
    const checks: ExperienceCheck[] = [];

    // 1. Has job title
    checks.push({
      name: 'Has job title',
      passed: entry.hasTitle,
      detail: entry.hasTitle ? `Job title detected: "${title}"` : 'No clear job title found in this entry',
    });

    // 2. Has company name
    checks.push({
      name: 'Has company name',
      passed: entry.hasCompany,
      detail: entry.hasCompany ? `Company identified: "${company}"` : 'No clear company name found',
    });

    // 3. Has date range
    checks.push({
      name: 'Has date range',
      passed: entry.hasDates,
      detail: entry.hasDates ? `Date range: ${dateRange}` : 'No date range found — ATS needs dates to determine experience timeline',
    });

    // 4. Has 3+ bullet points
    const hasSufficientBullets = entry.bulletPoints >= 3;
    checks.push({
      name: 'Has 3+ bullet points',
      passed: hasSufficientBullets,
      detail: hasSufficientBullets
        ? `${entry.bulletPoints} bullet points — good detail level`
        : `Only ${entry.bulletPoints} bullet point(s) — add more to showcase achievements`,
    });

    // 5. Has quantified achievement
    checks.push({
      name: 'Has quantified achievement',
      passed: entry.hasQuantifiedResults,
      detail: entry.hasQuantifiedResults
        ? 'Contains measurable results (numbers, percentages, or metrics)'
        : 'No quantified achievements found — add metrics like "Increased revenue by 25%"',
    });

    // 6. Starts bullets with action verbs
    const bulletStartsWithAction = bulletLines.filter((b) => {
      const firstWord = b.split(/\s+/)[0]?.toLowerCase() || '';
      return ACTION_VERB_STEMS.some((stem) => firstWord.startsWith(stem));
    }).length;
    const actionVerbRatio = bulletLines.length > 0 ? bulletStartsWithAction / bulletLines.length : 0;
    checks.push({
      name: 'Starts bullets with action verbs',
      passed: actionVerbRatio >= 0.5,
      detail: actionVerbRatio >= 0.5
        ? `${bulletStartsWithAction}/${bulletLines.length} bullets start with action verbs`
        : `Only ${bulletStartsWithAction}/${bulletLines.length} bullets start with action verbs — aim for all`,
    });

    // 7. No filler phrases
    const fillerPhrases = ['responsible for', 'duties included', 'helped with', 'assisted in', 'was responsible', 'worked on', 'tasked with', 'in charge of', 'dealt with'];
    const textLower = entry.text.toLowerCase();
    const foundFiller = fillerPhrases.filter((p) => textLower.includes(p));
    checks.push({
      name: 'No filler phrases',
      passed: foundFiller.length === 0,
      detail: foundFiller.length === 0
        ? 'No filler phrases detected — strong language'
        : `Contains filler phrases: ${foundFiller.map(f => `"${f}"`).join(', ')}`,
    });

    // 8. Has progression keywords
    const hasProgression = PROGRESSION_KEYWORDS.some((kw) => textLower.includes(kw));
    checks.push({
      name: 'Has progression keywords',
      passed: hasProgression,
      detail: hasProgression
        ? 'Contains career progression language (promoted, advanced, etc.)'
        : 'No career progression keywords found — consider adding if applicable',
    });

    // Calculate overall score for this entry
    const passedChecks = checks.filter((c) => c.passed).length;
    const overallScore = Math.round((passedChecks / checks.length) * 100);

    // Generate rewrite suggestions for weak bullet starters
    const rewriteSuggestions: RewriteSuggestion[] = [];
    for (const bullet of bulletLines) {
      for (const { pattern, replacement, reason } of REWRITE_MAP) {
        if (pattern.test(bullet)) {
          const improved = bullet.replace(pattern, replacement).replace(/^\s+/, '');
          // Capitalize first letter
          const capitalizedImproved = improved.charAt(0).toUpperCase() + improved.slice(1);
          rewriteSuggestions.push({
            original: bullet,
            improved: capitalizedImproved,
            reason,
          });
          break; // Only one suggestion per bullet
        }
      }
    }

    return {
      title,
      company,
      dateRange,
      overallScore,
      checks,
      rewriteSuggestions,
    };
  });
}

function stripDatesFromLine(line: string): string {
  return line
    // "December 2022 – March 2025", "Jan 2020 - Present"
    .replace(/\s*(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}\s*[-–—]\s*(?:(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|present|current|till\s*date|now)/gi, '')
    // "2020 - 2022", "2020 - Present"
    .replace(/\s*\d{4}\s*[-–—]\s*(?:\d{4}|present|current|now)/gi, '')
    // Standalone "Jan 2020" at end
    .replace(/\s+(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}\s*$/gi, '')
    .replace(/\s+$/, '')
    .trim();
}

function extractTitleFromEntry(entry: ExperienceEntry, firstLine: string): string {
  if (entry.title) return entry.title;
  let cleaned = stripDatesFromLine(firstLine);
  // If format is "Title | Company", take the title part
  const pipeMatch = cleaned.match(/^(.+?)\s*[|]\s*(.+)$/);
  if (pipeMatch) {
    return pipeMatch[1].trim();
  }
  // If format is "Title at Company" or "Title, Company"
  const atMatch = cleaned.match(/^(.+?)\s+(?:at|@)\s+(.+)$/i);
  if (atMatch) return atMatch[1].trim();
  return cleaned.length > 2 && cleaned.length < 80 ? cleaned : firstLine.substring(0, 50).trim() || 'Unknown Title';
}

function extractCompanyFromEntry(entry: ExperienceEntry, firstLine: string): string {
  let cleaned = stripDatesFromLine(firstLine);
  // If format is "Title | Company", take the company part
  const pipeMatch = cleaned.match(/^(.+?)\s*[|]\s*(.+)$/);
  if (pipeMatch) {
    return pipeMatch[2].trim();
  }
  // "Title at Company"
  const atMatch = cleaned.match(/^(.+?)\s+(?:at|@)\s+(.+)$/i);
  if (atMatch) return atMatch[2].trim();
  // Try second line
  const lines = entry.text.split('\n').filter((l) => l.trim());
  if (lines.length >= 2) {
    const secondLine = lines[1].trim();
    if (!/^[•\-\*▪▸►⦿◦‣·→]/.test(secondLine) && !/^\d{4}/.test(secondLine) && secondLine.length > 2 && secondLine.length < 80) {
      const cl = secondLine.replace(/\s*[-–—]\s*\d{4}.*$/i, '').replace(/\s*[-–—]\s*(?:present|current).*$/i, '').trim();
      if (cl.length > 2) return cl;
    }
  }
  // Fallback: try first line minus title
  const titleMatch = firstLine.match(JOB_TITLE_REGEX);
  if (titleMatch) {
    const afterTitle = firstLine.substring(firstLine.indexOf(titleMatch[0]) + titleMatch[0].length);
    const cl = afterTitle.replace(/^\s*[-–—|,@at]+\s*/i, '').replace(/\s*[-–—]\s*\d{4}.*$/i, '').trim();
    if (cl.length > 2 && cl.length < 80) return cl;
  }
  return 'Unknown Company';
}

function extractDateRangeFromEntry(entry: ExperienceEntry): string {
  const dateMatch = entry.text.match(
    /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4}\s*[-–—]\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4}|(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+)?\d{4}\s*[-–—]\s*(?:present|current)/i
  );
  if (dateMatch) return dateMatch[0].trim();
  // Fallback
  const years = entry.text.match(/\b(19|20)\d{2}\b/g);
  if (years && years.length >= 2) {
    return `${years[0]} - ${years[years.length - 1]}`;
  }
  if (years && years.length === 1) {
    const isPresent = /present|current|ongoing/i.test(entry.text);
    return isPresent ? `${years[0]} - Present` : years[0];
  }
  return 'No dates found';
}

// ─── Skills Analysis ────────────────────────────────────────────────────
function analyzeSkills(parsed: ParsedSections): SkillsAnalysis {
  const textLower = parsed.rawText.toLowerCase();

  // Find hard skills
  const foundHardSkills = HARD_SKILLS_COMMON.filter((s) => {
    if (FALSE_POSITIVE_SKILLS.has(s)) return false;
    if (s.length <= 3) {
      return new RegExp(`\\b${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(parsed.rawText);
    }
    return textLower.includes(s.toLowerCase());
  });

  // Find soft skills
  const foundSoftSkills = SOFT_SKILLS.filter((s) => textLower.includes(s.toLowerCase()));

  // Detect which categories are relevant
  const skillsByCategory: SkillCategory[] = [];

  for (const category of SKILLS_BY_CATEGORY) {
    const categorySkills = category.skills.map((skillName) => {
      let found = false;
      if (FALSE_POSITIVE_SKILLS.has(skillName)) {
        found = false; // Skip false positives
      } else if (skillName.length <= 3) {
        found = new RegExp(`\\b${skillName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(parsed.rawText);
      } else {
        found = textLower.includes(skillName.toLowerCase());
      }
      return { name: skillName, found };
    });

    const hasAnyFound = categorySkills.some((s) => s.found);
    if (hasAnyFound) {
      skillsByCategory.push({
        name: category.name,
        skills: categorySkills,
      });
    }
  }

  // Missing common skills: skills that are frequently found in resumes but not in this one
  // Pick from categories that are relevant (have at least 1 found skill)
  const missingCommonSkills: string[] = [];
  for (const cat of skillsByCategory) {
    const missing = cat.skills
      .filter((s) => !s.found)
      .map((s) => s.name)
      .slice(0, 3);
    missingCommonSkills.push(...missing);
  }

  // Total unique skills count
  const allFoundSkills = new Set([...foundHardSkills, ...foundSoftSkills]);
  const totalSkillsInResume = allFoundSkills.size;

  return {
    foundHardSkills,
    foundSoftSkills,
    missingCommonSkills: missingCommonSkills.slice(0, 15),
    skillsByCategory,
    totalSkillsInResume,
  };
}

// ─── Employment Gap Detection ───────────────────────────────────────────
function detectEmploymentGaps(parsed: ParsedSections): EmploymentGap[] {
  const gaps: EmploymentGap[] = [];
  const entries = parsed.experience;

  if (entries.length < 2) return gaps;

  // Build a list of roles with parsed dates
  interface RoleDate {
    label: string;
    startYear: number;
    startMonth: number;
    endYear: number;
    endMonth: number;
  }

  const roleDates: RoleDate[] = [];
  for (const entry of entries) {
    const dateInfo = parseDateRange(entry.text);
    if (dateInfo) {
      const label = entry.title || extractTitleFromEntry(entry, entry.text.split('\n')[0] || '');
      roleDates.push({
        label,
        startYear: dateInfo.startYear,
        startMonth: dateInfo.startMonth,
        endYear: dateInfo.endYear,
        endMonth: dateInfo.endMonth,
      });
    }
  }

  // Sort by end date descending (most recent first)
  roleDates.sort((a, b) => {
    const aEnd = a.endYear * 12 + a.endMonth;
    const bEnd = b.endYear * 12 + b.endMonth;
    return bEnd - aEnd;
  });

  // Check gaps between consecutive roles
  for (let i = 0; i < roleDates.length - 1; i++) {
    const current = roleDates[i];
    const previous = roleDates[i + 1]; // Previous = ended earlier

    // Current role starts after previous role ends
    const currentStartMonths = current.startYear * 12 + current.startMonth;
    const previousEndMonths = previous.endYear * 12 + previous.endMonth;

    const gapMonths = currentStartMonths - previousEndMonths;

    if (gapMonths > 3) {
      const severity: 'ok' | 'notable' | 'significant' =
        gapMonths <= 3 ? 'ok' : gapMonths <= 12 ? 'notable' : 'significant';

      gaps.push({
        between: `${previous.label} \u2192 ${current.label}`,
        gapMonths,
        severity,
      });
    }
  }

  return gaps;
}

function parseDateRange(text: string): { startYear: number; startMonth: number; endYear: number; endMonth: number } | null {
  // Try full date range: "Month Year - Month Year" or "Month Year - Present"
  const fullMatch = text.match(
    /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{4})\s*[-–—]\s*(?:(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{4})|(present|current))/i
  );

  if (fullMatch) {
    const startMonth = MONTH_NAMES[fullMatch[1].toLowerCase().substring(0, 3)] ?? 0;
    const startYear = parseInt(fullMatch[2]);
    let endMonth: number;
    let endYear: number;
    if (fullMatch[5]) {
      // "Present"
      const now = new Date();
      endMonth = now.getMonth();
      endYear = now.getFullYear();
    } else {
      endMonth = MONTH_NAMES[fullMatch[3].toLowerCase().substring(0, 3)] ?? 11;
      endYear = parseInt(fullMatch[4]);
    }
    return { startYear, startMonth, endYear, endMonth };
  }

  // Try year-only range: "2020 - 2022" or "2020 - Present"
  const yearMatch = text.match(
    /\b(\d{4})\s*[-–—]\s*(?:(\d{4})|(present|current))/i
  );

  if (yearMatch) {
    const startYear = parseInt(yearMatch[1]);
    let endYear: number;
    if (yearMatch[3]) {
      endYear = new Date().getFullYear();
    } else {
      endYear = parseInt(yearMatch[2]);
    }
    return { startYear, startMonth: 0, endYear, endMonth: 11 };
  }

  return null;
}

// ─── ATS-Specific Tips ──────────────────────────────────────────────────
function generateATSTips(atsId: string): ATSTip[] {
  const ats = getATSProfile(atsId);
  const tips: ATSTip[] = [];

  // Generate tips from the ATS profile's tips field
  if (ats.tips && ats.tips.length > 0) {
    for (const tip of ats.tips) {
      // Extract a short title from the tip (first phrase before dash/colon or first 6 words)
      const titleMatch = tip.match(/^(.+?)\s*[-–—:]\s*/);
      const title = titleMatch
        ? titleMatch[1].trim()
        : tip.split(/\s+/).slice(0, 6).join(' ');
      tips.push({
        title: title.length > 50 ? title.substring(0, 50) + '...' : title,
        description: tip,
        importance: 'high',
      });
    }
  }

  // Generate tips from parsing quirks
  if (ats.parsingQuirks && ats.parsingQuirks.length > 0) {
    for (const quirk of ats.parsingQuirks) {
      const titleMatch = quirk.match(/^(.+?)\s*[-–—:]\s*/);
      const title = titleMatch
        ? titleMatch[1].trim()
        : quirk.split(/\s+/).slice(0, 6).join(' ');
      tips.push({
        title: title.length > 50 ? title.substring(0, 50) + '...' : title,
        description: quirk,
        importance: 'medium',
      });
    }
  }

  // Add generic tips based on ATS characteristics
  if (ats.preferredFormat === 'docx') {
    tips.push({
      title: 'Use DOCX Format',
      description: `${ats.name} has better parsing accuracy with DOCX files. Consider converting your resume from PDF to DOCX.`,
      importance: 'high',
    });
  }

  if (ats.parsingStrength === 'low') {
    tips.push({
      title: 'Simple Formatting Recommended',
      description: `${ats.name} has limited parsing capabilities. Use the simplest possible formatting — no tables, columns, headers/footers, or graphics.`,
      importance: 'high',
    });
  } else if (ats.parsingStrength === 'medium') {
    tips.push({
      title: 'Clean Layout Preferred',
      description: `${ats.name} has moderate parsing capability. Stick to single-column layouts with standard section headings for best results.`,
      importance: 'medium',
    });
  }

  if (ats.category === 'staffing-niche') {
    tips.push({
      title: 'Staffing ATS Keywords',
      description: 'Staffing-focused ATS systems prioritize keyword matching heavily. Ensure your skills section contains exact keyword matches from the job posting.',
      importance: 'high',
    });
  }

  if (ats.category === 'enterprise') {
    tips.push({
      title: 'Enterprise ATS Compliance',
      description: 'Enterprise ATS systems often use knock-out questions and strict filters. Make sure your resume clearly states required qualifications, years of experience, and certifications.',
      importance: 'medium',
    });
  }

  // Add a general best-practice tip
  tips.push({
    title: 'Standard Section Names',
    description: 'Use standard section headings like "Experience", "Education", "Skills", and "Certifications". Avoid creative alternatives that ATS may not recognize.',
    importance: 'medium',
  });

  return tips;
}

// ─── JD Matching ────────────────────────────────────────────────────────
function matchJobDescription(parsed: ParsedSections, jd: string): JDMatchResult {
  const jdLower = jd.toLowerCase();
  const resumeLower = parsed.rawText.toLowerCase();

  // Stopwords
  const stopwords = new Set(['the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your', 'about', 'they', 'been', 'their', 'what', 'when', 'which', 'more', 'also', 'than', 'into', 'some', 'such', 'only', 'other', 'were', 'them', 'then', 'just', 'over', 'after', 'before', 'between', 'each', 'those', 'these', 'could', 'would', 'should', 'must', 'able', 'work', 'like', 'well', 'very', 'being', 'make', 'made', 'know', 'take', 'come', 'want', 'look', 'help', 'need', 'every', 'most', 'role', 'team', 'join', 'opportunity', 'company', 'looking']);

  // Extract meaningful keywords from JD
  const jdWords = jdLower
    .split(/[\s,;.!?()[\]{}\-–—/\\|:'"]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 3 && !stopwords.has(w));

  const jdKeywords = Array.from(new Set(jdWords));

  // Find hard skills in JD
  const jdHardSkills = HARD_SKILLS_COMMON.filter((s) => {
    if (FALSE_POSITIVE_SKILLS.has(s)) return false;
    return jdLower.includes(s.toLowerCase());
  });
  const resumeHardSkills = HARD_SKILLS_COMMON.filter((s) => {
    if (FALSE_POSITIVE_SKILLS.has(s)) return false;
    return resumeLower.includes(s.toLowerCase());
  });
  const matchedHard = jdHardSkills.filter((s) => resumeHardSkills.includes(s));
  const hardSkillsMatch = jdHardSkills.length > 0
    ? Math.round((matchedHard.length / jdHardSkills.length) * 100)
    : 50;

  // Find soft skills in JD
  const jdSoftSkills = SOFT_SKILLS.filter((s) => jdLower.includes(s.toLowerCase()));
  const resumeSoftSkills = SOFT_SKILLS.filter((s) => resumeLower.includes(s.toLowerCase()));
  const matchedSoft = jdSoftSkills.filter((s) => resumeSoftSkills.includes(s));
  const softSkillsMatch = jdSoftSkills.length > 0
    ? Math.round((matchedSoft.length / jdSoftSkills.length) * 100)
    : 50;

  // Overall keyword overlap
  const matchedKeywords = jdKeywords.filter((k) => resumeLower.includes(k));
  const missingKeywords = jdKeywords
    .filter((k) => !resumeLower.includes(k))
    .filter((k) => k.length > 4)
    .slice(0, 20);

  const overallMatch = jdKeywords.length > 0
    ? Math.round((matchedKeywords.length / jdKeywords.length) * 100)
    : 30;

  // Title alignment
  const titlePatterns = /\b(engineer|developer|manager|analyst|designer|director|lead|senior|junior|specialist|coordinator|consultant|architect|administrator|executive|officer|associate|intern|scientist|researcher|strategist|writer|editor|marketer|recruiter|sales|account|product|program|project|operations|finance|marketing|data|software|frontend|backend|full.?stack|devops|cloud|security|mobile|web|representative|technician|assistant)\b/gi;
  const jdTitles = Array.from(new Set((jd.match(titlePatterns) || []).map((t) => t.toLowerCase())));
  const resumeTitles = Array.from(new Set((parsed.rawText.match(titlePatterns) || []).map((t) => t.toLowerCase())));
  const matchedTitles = jdTitles.filter((t) => resumeTitles.includes(t));
  const titleAlignment = jdTitles.length > 0
    ? Math.round((matchedTitles.length / jdTitles.length) * 100)
    : 30;

  // Experience match (years)
  const jdYears = jd.match(/(\d+)\+?\s*(?:years?|yrs?)/i);
  const resumeYearMentions = parsed.rawText.match(/\b(19|20)\d{2}\b/g) || [];
  let experienceMatch = 50;
  if (jdYears) {
    const requiredYears = parseInt(jdYears[1]);
    if (resumeYearMentions.length >= 2) {
      const years = resumeYearMentions.map((y) => parseInt(y)).sort();
      const span = years[years.length - 1] - years[0];
      experienceMatch = span >= requiredYears ? 90 : span >= requiredYears * 0.7 ? 65 : 35;
    } else {
      experienceMatch = 30;
    }
  }

  // Education match
  const eduKeywords = ['bachelor', 'master', 'phd', 'mba', 'degree', 'b.s.', 'm.s.', 'b.a.', 'm.a.', 'b.tech', 'm.tech', 'diploma', 'certified'];
  const jdEdu = eduKeywords.filter((e) => jdLower.includes(e));
  const resumeEdu = eduKeywords.filter((e) => resumeLower.includes(e));
  const matchedEdu = jdEdu.filter((e) => resumeEdu.includes(e));
  const educationMatch = jdEdu.length > 0
    ? Math.round((matchedEdu.length / jdEdu.length) * 100)
    : 50;

  // Suggestions
  const suggestions: string[] = [];
  const missingHard = jdHardSkills.filter((s) => !matchedHard.includes(s));
  if (missingHard.length > 0) {
    suggestions.push(`Add these missing technical skills from the JD: ${missingHard.join(', ')}`);
  }
  if (missingKeywords.length > 5) {
    suggestions.push(`Key terms missing from your resume: ${missingKeywords.slice(0, 8).join(', ')}`);
  }
  if (titleAlignment < 50) {
    suggestions.push('Align your job titles and summary more closely with the target position title');
  }
  if (experienceMatch < 50) {
    suggestions.push('The job may require more experience than currently demonstrated on your resume');
  }
  if (educationMatch < 50 && jdEdu.length > 0) {
    suggestions.push('Your education section does not match the requirements in the job description');
  }

  return {
    overallMatch,
    hardSkillsMatch,
    softSkillsMatch,
    titleAlignment,
    experienceMatch,
    educationMatch,
    matchedKeywords: matchedKeywords.slice(0, 30),
    missingKeywords: missingKeywords.slice(0, 20),
    suggestions,
  };
}

function scoreJDMatch(jdMatch: JDMatchResult): ParameterScore[] {
  const params: ParameterScore[] = [];

  params.push({
    name: 'Overall JD Keyword Match',
    score: jdMatch.overallMatch,
    maxScore: 100,
    status: jdMatch.overallMatch >= 70 ? 'pass' : jdMatch.overallMatch >= 45 ? 'warning' : 'fail',
    details: `${jdMatch.overallMatch}% of job description keywords found in your resume`,
    category: 'jd-match',
    suggestions: jdMatch.overallMatch < 70 ? ['Tailor your resume to include more keywords from the specific job description'] : [],
    impact: 'critical',
  });

  params.push({
    name: 'Hard Skills Match',
    score: jdMatch.hardSkillsMatch,
    maxScore: 100,
    status: jdMatch.hardSkillsMatch >= 70 ? 'pass' : jdMatch.hardSkillsMatch >= 45 ? 'warning' : 'fail',
    details: `${jdMatch.hardSkillsMatch}% of required technical skills matched`,
    category: 'jd-match',
    suggestions: jdMatch.hardSkillsMatch < 70 ? ['Add the specific technical skills mentioned in the job description to your skills section and experience'] : [],
    impact: 'critical',
  });

  params.push({
    name: 'Soft Skills Match',
    score: jdMatch.softSkillsMatch,
    maxScore: 100,
    status: jdMatch.softSkillsMatch >= 70 ? 'pass' : jdMatch.softSkillsMatch >= 45 ? 'warning' : 'fail',
    details: `${jdMatch.softSkillsMatch}% of desired soft skills found`,
    category: 'jd-match',
    suggestions: jdMatch.softSkillsMatch < 70 ? ['Incorporate soft skills mentioned in the JD within your experience descriptions'] : [],
    impact: 'critical',
  });

  params.push({
    name: 'Title & Role Alignment',
    score: jdMatch.titleAlignment,
    maxScore: 100,
    status: jdMatch.titleAlignment >= 60 ? 'pass' : jdMatch.titleAlignment >= 40 ? 'warning' : 'fail',
    details: `${jdMatch.titleAlignment}% alignment between your titles/roles and the target position`,
    category: 'jd-match',
    suggestions: jdMatch.titleAlignment < 60 ? ['Use similar job title language as the target position in your professional summary'] : [],
    impact: 'critical',
  });

  params.push({
    name: 'Experience Level Match',
    score: jdMatch.experienceMatch,
    maxScore: 100,
    status: jdMatch.experienceMatch >= 70 ? 'pass' : jdMatch.experienceMatch >= 45 ? 'warning' : 'fail',
    details: jdMatch.experienceMatch >= 70
      ? 'Your experience level appears to match the requirements'
      : 'Your experience level may not fully match the job requirements',
    category: 'jd-match',
    suggestions: jdMatch.experienceMatch < 70 ? ['Highlight your total years of relevant experience more prominently'] : [],
    impact: 'critical',
  });

  params.push({
    name: 'Education Requirements Match',
    score: jdMatch.educationMatch,
    maxScore: 100,
    status: jdMatch.educationMatch >= 70 ? 'pass' : jdMatch.educationMatch >= 45 ? 'warning' : 'fail',
    details: jdMatch.educationMatch >= 70
      ? 'Your education matches the job requirements'
      : 'Your education section may not fully match the job requirements',
    category: 'jd-match',
    suggestions: jdMatch.educationMatch < 70 ? ['Ensure your education section matches the requirements listed in the job description'] : [],
    impact: 'critical',
  });

  return params;
}

// ─── Enhanced Recommendations ───────────────────────────────────────────
function generateRecommendations(
  params: ParameterScore[],
  parsed: ParsedSections,
  jdMatch: JDMatchResult | null,
  atsId: string
): Recommendation[] {
  const recs: Recommendation[] = [];
  const seenTexts = new Set<string>();

  // Helper to add a recommendation without duplicates
  function addRec(text: string, impact: 'critical' | 'high' | 'medium' | 'low', category: string, example?: string) {
    if (seenTexts.has(text)) return;
    seenTexts.add(text);
    recs.push({ text, impact, category, example });
  }

  // Generate recommendations from parameter scores
  for (const p of params) {
    const impact: 'critical' | 'high' | 'medium' | 'low' =
      p.score < 30 ? 'critical' : p.score < 50 ? 'high' : p.score < 75 ? 'medium' : 'low';

    if (p.status === 'fail' || p.status === 'warning') {
      for (const suggestion of p.suggestions) {
        addRec(suggestion, impact, p.category);
      }
    }
  }

  // Content-specific recommendations with examples
  const textLower = parsed.rawText.toLowerCase();
  const fillerPhrases = ['responsible for', 'duties included', 'helped with', 'assisted in', 'was responsible', 'worked on', 'tasked with', 'in charge of', 'dealt with'];
  const foundFillers = fillerPhrases.filter((p) => textLower.includes(p));

  if (foundFillers.length > 0) {
    addRec(
      'Replace filler phrases with strong action verbs',
      foundFillers.length > 2 ? 'high' : 'medium',
      'content',
      '"Responsible for managing team" \u2192 "Managed cross-functional team of 8"'
    );
  }

  // Experience bullet improvement examples
  if (parsed.experience.some((e) => e.bulletPoints < 3)) {
    addRec(
      'Add more bullet points to underdeveloped experience entries',
      'medium',
      'content',
      'Each role should have 3-5 bullet points highlighting achievements, not just responsibilities'
    );
  }

  if (parsed.experience.some((e) => !e.hasQuantifiedResults)) {
    addRec(
      'Add quantified achievements to roles missing metrics',
      'high',
      'content',
      '"Improved process" \u2192 "Improved onboarding process, reducing time-to-productivity by 30%"'
    );
  }

  // ATS-specific recommendations
  const ats = getATSProfile(atsId);
  if (ats.preferredFormat === 'docx') {
    addRec(
      `${ats.name} works best with DOCX files — consider submitting in DOCX format`,
      'medium',
      'format'
    );
  }

  // JD-specific recommendations
  if (jdMatch) {
    if (jdMatch.missingKeywords.length > 5) {
      addRec(
        `Top missing keywords from JD: ${jdMatch.missingKeywords.slice(0, 8).join(', ')}`,
        'high',
        'jd-match'
      );
    }

    const missingHard = jdMatch.missingKeywords.filter((k) =>
      HARD_SKILLS_COMMON.some((s) => s.includes(k) || k.includes(s))
    );
    if (missingHard.length > 0) {
      addRec(
        'Add specific technical skills mentioned in the job description',
        'critical',
        'keywords',
        `Missing skills: ${missingHard.slice(0, 5).join(', ')}`
      );
    }
  }

  // Portfolio recommendation
  if (!parsed.contactInfo.hasPortfolio) {
    addRec(
      'Consider adding a portfolio or GitHub link to strengthen your profile',
      'low',
      'structure',
      'Add a link like github.com/username or portfolio.dev to your contact section'
    );
  }

  // Sort by impact priority
  const impactOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
  recs.sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact]);

  return recs.slice(0, 20);
}

// ─── Summary ────────────────────────────────────────────────────────────
function generateSummary(
  score: number,
  status: string,
  atsName: string,
  categories: CategoryScore[],
  jdMatch: JDMatchResult | null,
): string {
  const statusText = status === 'likely-pass'
    ? 'Your resume is well-optimized and likely to pass'
    : status === 'borderline'
    ? 'Your resume has issues that may affect its chances of passing'
    : 'Your resume needs significant improvements to pass';

  let summary = `${statusText} ${atsName} ATS screening with a score of ${score}/100. `;

  const weakest = categories
    .filter((c) => c.category !== 'jd-match')
    .sort((a, b) => a.score - b.score)[0];
  const strongest = categories
    .filter((c) => c.category !== 'jd-match')
    .sort((a, b) => b.score - a.score)[0];

  if (strongest) {
    summary += `Strongest area: ${strongest.label} (${strongest.score}%). `;
  }
  if (weakest && weakest.score < 75) {
    summary += `Needs most work: ${weakest.label} (${weakest.score}%). `;
  }

  if (jdMatch) {
    summary += `Job description match: ${jdMatch.overallMatch}%.`;
  }

  return summary;
}
