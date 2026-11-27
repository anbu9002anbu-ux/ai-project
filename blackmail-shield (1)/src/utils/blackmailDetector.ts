export type ThreatCategory = 'Media Threat' | 'Financial Extortion' | 'Viral Shaming' | 'Coercion';

export interface MatchedSignal {
  phrase: string;
  category: ThreatCategory;
}

export interface ScanResult {
  status: 'DANGER' | 'SAFE';
  score: 95 | 5;
  label: 'DANGER BLACKMAIL' | 'SAFE';
  matchedSignals: MatchedSignal[];
  checkedAt: string;
  summary: string;
}

interface PatternRule {
  pattern: RegExp;
  displayPhrase: string;
  category: ThreatCategory;
}

const BLACKMAIL_RULES: PatternRule[] = [
  {
    pattern: /\bphoto\s*poduven\b/i,
    displayPhrase: 'photo poduven',
    category: 'Media Threat',
  },
  {
    pattern: /\bphotos?\s*poduv(?:en|om|anga)\b/i,
    displayPhrase: 'photo poduven',
    category: 'Media Threat',
  },
  {
    pattern: /\b(?:video|pic|pics|image)\s*poduv(?:en|om|anga)\b/i,
    displayPhrase: 'video/pic poduven',
    category: 'Media Threat',
  },
  {
    pattern: /\bpanam\s*kud(?:u|unga|ukanum)\b/i,
    displayPhrase: 'panam kudu',
    category: 'Financial Extortion',
  },
  {
    pattern: /\bpanam\s*(?:venum|anupu|send\s*pannu|transfer)\b/i,
    displayPhrase: 'panam demand',
    category: 'Financial Extortion',
  },
  {
    pattern: /\b(?:money|cash|amount)\s*kud(?:u|unga)\b/i,
    displayPhrase: 'money kudu',
    category: 'Financial Extortion',
  },
  {
    pattern: /\bviral\s*a+kiduven\b/i,
    displayPhrase: 'viral aakiduven',
    category: 'Viral Shaming',
  },
  {
    pattern: /\bviral\s*(?:akiduven|panniduven|paniduven|aakiduvom|aakuven)\b/i,
    displayPhrase: 'viral aakiduven',
    category: 'Viral Shaming',
  },
  {
    pattern: /\b(?:leak|share|post)\s*(?:pannuven|paniduven|panniduvom)\b/i,
    displayPhrase: 'leak pannuven',
    category: 'Media Threat',
  },
  {
    pattern: /\b(?:social\s*media|insta|instagram|whatsapp|group|youtube|fb|facebook)\s*(?:la|layum|il)\s*(?:poduven|post|share|anupuven)\b/i,
    displayPhrase: 'social media la poduven',
    category: 'Viral Shaming',
  },
  {
    pattern: /\b(?:family|parents|friends|college|office)\s*(?:kitta|kitayum|ku)\s*(?:anupuven|kaatuven|send|solluven)\b/i,
    displayPhrase: 'family kitta anupuven',
    category: 'Coercion',
  },
  {
    pattern: /\b(?:expose|defame|ruin)\s*(?:pannuven|paniduven|you|your\s*life)\b/i,
    displayPhrase: 'expose threat',
    category: 'Coercion',
  },
  {
    pattern: /\bblackmail\b/i,
    displayPhrase: 'blackmail',
    category: 'Coercion',
  },
  {
    pattern: /\b(?:morphed|nude|private\s*(?:photo|photos|video|videos))\b/i,
    displayPhrase: 'private/morphed media',
    category: 'Media Threat',
  },
  {
    pattern: /\b(?:pay|send\s*(?:money|cash|amount)|transfer|gpay|upi)\b.{0,35}\b(?:or\s*else|illana|illati|otherwise|leak|share|post|viral)\b/i,
    displayPhrase: 'payment ultimatum',
    category: 'Financial Extortion',
  },
  {
    pattern: /\b(?:leak|share|post|viral|upload)\b.{0,35}\b(?:unless|if\s*you\s*don'?t\s*pay|illana|panam|money|cash|rs\.?|₹)\b/i,
    displayPhrase: 'extortion threat',
    category: 'Financial Extortion',
  },
];

export const SAMPLE_BLACKMAIL_CHAT =
  "Hey, unga private photo ellam enkitta iruku. Iniku night 9 PM kulla 25,000 panam kudu, illana ella social media layum photo poduven. Un family kitta anupi viral aakiduven.";

export const SAMPLE_NORMAL_CHAT =
  "Hi macha, evening class mudinjathum library pakkam polama? Nalaiku exam ku important notes konjam share pannu please, canteen la tea kudichitu padikalam.";

export function analyzeChatMessage(rawText: string): ScanResult {
  const text = rawText.trim();
  const matchedSignals: MatchedSignal[] = [];
  const seenPhrases = new Set<string>();

  for (const rule of BLACKMAIL_RULES) {
    const match = text.match(rule.pattern);
    if (match) {
      const exactText = match[0].trim();
      const normalizedKey = rule.displayPhrase.toLowerCase();
      if (!seenPhrases.has(normalizedKey)) {
        seenPhrases.add(normalizedKey);
        matchedSignals.push({
          phrase: exactText.length <= 36 ? exactText : rule.displayPhrase,
          category: rule.category,
        });
      }
    }
  }

  const now = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  if (matchedSignals.length > 0) {
    return {
      status: 'DANGER',
      score: 95,
      label: 'DANGER BLACKMAIL',
      matchedSignals,
      checkedAt: now,
      summary:
        'High-confidence extortion and non-consensual media threat language detected in this chat.',
    };
  }

  return {
    status: 'SAFE',
    score: 5,
    label: 'SAFE',
    matchedSignals: [],
    checkedAt: now,
    summary:
      'No blackmail demands, media leak threats, or coercion phrases were detected in this message.',
  };
}
