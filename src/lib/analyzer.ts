import { I4C_ACTIVE_ADVISORIES, CyberAdvisoryItem } from './i4cThreats';

export interface DynamicQuestion {
  id: string;
  question: string;
  riskWeight: number; // Points deducted if user answers "Yes"
}

export interface ScanAnalysisResult {
  target: string;
  domain: string;
  category: 'shopping' | 'finance' | 'govt_apk' | 'general';
  baseScore: number; // 0 to 100
  riskLevel: 'SAFE' | 'SUSPICIOUS' | 'DANGEROUS';
  flags: string[];
  matchedI4CAdvisories: CyberAdvisoryItem[];
  domainAgeDays: number | null;
  questions: DynamicQuestion[];
}

const TRUSTED_BRANDS = [
  { name: 'amazon', official: 'amazon.in' },
  { name: 'flipkart', official: 'flipkart.com' },
  { name: 'sbi', official: 'onlinesbi.sbi' },
  { name: 'hdfc', official: 'hdfcbank.com' },
  { name: 'icici', official: 'icicibank.com' },
  { name: 'paytm', official: 'paytm.com' },
  { name: 'phonepe', official: 'phonepe.com' },
  { name: 'zerodha', official: 'zerodha.com' },
  { name: 'groww', official: 'groww.in' },
  { name: 'irctc', official: 'irctc.co.in' },
  { name: 'parivahan', official: 'parivahan.gov.in' },
  { name: 'meesho', official: 'meesho.com' },
  { name: 'myntra', official: 'myntra.com' },
];

const SUSPICIOUS_TLDS = ['.xyz', '.top', '.club', '.online', '.site', '.icu', '.vip', '.buzz', '.tk', '.ml', '.ga'];

// Simple Levenshtein distance to catch typosquatting (e.g., amaz0n, flipkrt)
function levenshtein(a: string, b: string): number {
  const matrix = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) matrix[i][0] = i;
  for (let j = 0; j <= b.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }
  return matrix[a.length][b.length];
}

// Fetch live domain registration age via IANA RDAP
async function getDomainAgeDays(domain: string): Promise<number | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://rdap.org{domain}`, { signal: controller.signal });

    clearTimeout(timeout);
    if (!res.ok) return null;

    const data = await res.json();
    const regEvent = data.events?.find((e: { eventAction: string }) => e.eventAction === 'registration');
    if (!regEvent?.eventDate) return null;

    const createdDate = new Date(regEvent.eventDate).getTime();
    const ageDays = Math.floor((Date.now() - createdDate) / (1000 * 60 * 60 * 24));
    return ageDays >= 0 ? ageDays : null;
  } catch {
    return null;
  }
}

export async function analyzeTarget(rawInput: string): Promise<ScanAnalysisResult> {
  let normalized = rawInput.trim().toLowerCase();
  if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
    normalized = 'https://' + normalized;
  }

  let hostname = normalized;
  let fullUrl = normalized;
  let isHttps = rawInput.trim().toLowerCase().startsWith('https://') || !rawInput.includes('http://');

  try {
    const parsed = new URL(normalized);
    hostname = parsed.hostname.replace(/^www\./, '');
    fullUrl = parsed.href;
  } catch {
    hostname = rawInput.trim().toLowerCase();
  }

  // Extract root domain (e.g., example.com -> example.com)
  const parts = hostname.split('.');
  const rootDomain = parts.length > 2 && !hostname.endsWith('.co.in') && !hostname.endsWith('.gov.in')
    ? parts.slice(-2).join('.')
    : hostname;

  let penalty = 0;
  const flags: string[] = [];

  // 1. Check Official Safe Whitelist First
  const isOfficialWhitelist = TRUSTED_BRANDS.some(
    (b) => hostname === b.official || hostname.endsWith('.' + b.official)
  ) || hostname.endsWith('.gov.in') || hostname.endsWith('.nic.in');

  if (isOfficialWhitelist) {
    return {
      target: rawInput,
      domain: hostname,
      category: 'general',
      baseScore: 98,
      riskLevel: 'SAFE',
      flags: ['Verified official domain or government portal'],
      matchedI4CAdvisories: [],
      domainAgeDays: 3650,
      questions: [
        { id: 'q_login', question: 'Did you arrive at this website directly (not via a random SMS/WhatsApp link)?', riskWeight: -5 },
      ],
    };
  }

  // 2. HTTPS / SSL Check
  if (!isHttps || rawInput.trim().toLowerCase().startsWith('http://')) {
    penalty += 20;
    flags.push('Insecure connection (No HTTPS encryption)');
  }

  // 3. Direct APK Sideload Check
  if (fullUrl.endsWith('.apk') || fullUrl.includes('.apk?')) {
    penalty += 55;
    flags.push('Direct Android .APK download detected outside Google Play Store (High Malware Risk)');
  }

  // 4. I4C / Cybercrime Advisory Pattern Match
  const matchedI4CAdvisories: CyberAdvisoryItem[] = [];
  for (const adv of I4C_ACTIVE_ADVISORIES) {
    const hit = adv.indicators.some((ind) => fullUrl.includes(ind));
    if (hit) {
      matchedI4CAdvisories.push(adv);
      penalty += 40;
      flags.push(`Matches active I4C Threat Pattern: ${adv.title}`);
    }
  }

  // 5. Suspicious Free/Disposable TLD Check
  if (SUSPICIOUS_TLDS.some((tld) => hostname.endsWith(tld))) {
    penalty += 20;
    flags.push('Uses a high-risk domain extension frequently abused by scam sites');
  }

  // 6. Brand Typosquatting & Impersonation Check
  const domainLabel = rootDomain.split('.')[0];
  for (const brand of TRUSTED_BRANDS) {
    if (hostname.includes(brand.name) && !hostname.endsWith(brand.official)) {
      penalty += 45;
      flags.push(`Possible impersonation of "${brand.name.toUpperCase()}" (Official site is ${brand.official})`);
      break;
    }
    const dist = levenshtein(domainLabel, brand.name);
    if (brand.name.length >= 4 && dist > 0 && dist <= 2) {
      penalty += 40;
      flags.push(`Lookalike spelling of "${brand.name.toUpperCase()}" detected (Typosquatting)`);
      break;
    }
  }

  // 7. Live RDAP Domain Age Check
  const domainAgeDays = await getDomainAgeDays(rootDomain);
  if (domainAgeDays !== null) {
    if (domainAgeDays < 30) {
      penalty += 35;
      flags.push(`Brand new domain registered only ${domainAgeDays} days ago`);
    } else if (domainAgeDays < 90) {
      penalty += 15;
      flags.push(`Recently registered domain (${domainAgeDays} days old)`);
    }
  }

  // 8. Detect Category & Generate Context-Aware Questions
  let category: ScanAnalysisResult['category'] = 'general';
  let questions: DynamicQuestion[] = [];

  if (/shop|sale|offer|deal|store|mart|fashion|kart|discount/.test(fullUrl)) {
    category = 'shopping';
    questions = [
      { id: 'q_price', question: 'Are branded items listed at 70%–90% cheaper than Amazon/Flipkart?', riskWeight: 25 },
      { id: 'q_cod', question: 'Is Cash on Delivery (COD) unavailable or disabled at checkout?', riskWeight: 20 },
      { id: 'q_ad', question: 'Did you find this website through an Instagram/Facebook sponsored ad?', riskWeight: 15 },
    ];
  } else if (/invest|trade|stock|ipo|profit|crypto|loan|bank|kyc|upi/.test(fullUrl)) {
    category = 'finance';
    questions = [
      { id: 'q_group', question: 'Were you added to a WhatsApp or Telegram group promising high returns?', riskWeight: 30 },
      { id: 'q_pin', question: 'Is the site/app asking for your UPI PIN, OTP, or remote screen access?', riskWeight: 35 },
      { id: 'q_sebi', question: 'Is this app missing from the official Google Play Store / Apple App Store?', riskWeight: 25 },
    ];
  } else if (/gov|yojana|challan|parivahan|kisan|pm|rto|electricity|\.apk/.test(fullUrl)) {
    category = 'govt_apk';
    questions = [
      { id: 'q_whatsapp', question: 'Did you receive this link or APK file as a forward on WhatsApp/SMS?', riskWeight: 30 },
      { id: 'q_perm', question: 'Does it ask for SMS reading or Accessibility permissions on your phone?', riskWeight: 35 },
      { id: 'q_urgency', question: 'Does the message threaten account suspension or legal fine within 24 hours?', riskWeight: 20 },
    ];
  } else {
    questions = [
      { id: 'q_forward', question: 'Did you receive this link from an unknown sender on WhatsApp, SMS, or Telegram?', riskWeight: 20 },
      { id: 'q_sensitive', question: 'Is the page asking for passwords, Aadhaar/PAN, or payment details immediately?', riskWeight: 25 },
      { id: 'q_spelling', question: 'Did you notice poor grammar, broken links, or missing customer care numbers?', riskWeight: 15 },
    ];
  }

  const baseScore = Math.max(5, Math.min(100, 100 - penalty));
  const riskLevel: ScanAnalysisResult['riskLevel'] =
    baseScore < 45 ? 'DANGEROUS' : baseScore < 75 ? 'SUSPICIOUS' : 'SAFE';

  if (flags.length === 0) {
    flags.push('No immediate technical red flags detected; verify user Q&A and reviews below.');
  }

  return {
    target: rawInput,
    domain: hostname,
    category,
    baseScore,
    riskLevel,
    flags,
    matchedI4CAdvisories,
    domainAgeDays,
    questions,
  };
}
