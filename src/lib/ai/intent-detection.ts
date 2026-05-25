import { ChatIntent, Lead, EventType } from '@/types';

const INTENT_KEYWORDS: Record<ChatIntent, string[]> = {
  [ChatIntent.WeddingDecoration]: [
    'wedding decoration', 'wedding decor', 'wedding setup', 'shaadi decoration',
    'shaadi decor', 'marriage decoration', 'wedding stage', 'mandap', 'wedding flowers',
  ],
  [ChatIntent.NikahPlanning]: [
    'nikah', 'nikkah', 'nikah ceremony', 'nikah setup', 'nikah planning',
    'islamic wedding', 'walima',
  ],
  [ChatIntent.EngagementDecoration]: [
    'engagement', 'ring ceremony', 'engagement decoration', 'engagement setup',
    'sagai', 'roka', 'engagement party',
  ],
  [ChatIntent.HaldiMehendiSetup]: [
    'haldi', 'mehendi', 'mehndi', 'haldi ceremony', 'mehendi ceremony',
    'haldi setup', 'mehendi decoration', 'sangeet',
  ],
  [ChatIntent.ReceptionPlanning]: [
    'reception', 'reception decoration', 'reception party', 'reception setup',
    'reception planning', 'wedding reception',
  ],
  [ChatIntent.VenueDecoration]: [
    'venue decoration', 'venue decor', 'venue setup', 'hall decoration',
    'banquet decoration', 'outdoor decoration', 'garden setup',
  ],
  [ChatIntent.PricingInquiry]: [
    'price', 'pricing', 'cost', 'budget', 'how much', 'rate', 'charges',
    'package', 'quotation', 'quote', 'expensive', 'affordable', 'kitna',
  ],
  [ChatIntent.AvailabilityInquiry]: [
    'available', 'availability', 'date', 'free', 'book date', 'when',
    'schedule', 'calendar', 'slot',
  ],
  [ChatIntent.ThemeConsultation]: [
    'theme', 'style', 'rustic', 'royal', 'minimalist', 'floral', 'vintage',
    'modern', 'traditional', 'contemporary', 'color scheme', 'aesthetic',
  ],
  [ChatIntent.BookingConsultation]: [
    'book', 'booking', 'reserve', 'confirm', 'finalize', 'interested',
    'want to hire', 'need services', 'consultation', 'meet', 'visit',
  ],
  [ChatIntent.CorporateEvent]: [
    'corporate', 'office event', 'company event', 'conference', 'seminar',
    'business event', 'corporate party', 'annual function', 'team event',
  ],
};

export function detectIntent(message: string): ChatIntent | null {
  const lowerMessage = message.toLowerCase();

  let bestIntent: ChatIntent = ChatIntent.WeddingDecoration;
  let highestScore = 0;

  for (const [intent, keywords] of Object.entries(INTENT_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        score += keyword.split(' ').length;
      }
    }
    if (score > highestScore) {
      highestScore = score;
      bestIntent = intent as ChatIntent;
    }
  }

  if (highestScore === 0) {
    return null;
  }

  return bestIntent;
}

export function extractLeadInfo(
  messages: Array<{ role: string; content: string }>
): Partial<Lead> {
  const lead: Partial<Lead> = {};
  const fullText = messages
    .filter((m) => m.role === 'user')
    .map((m) => m.content)
    .join(' ');

  // Extract name
  const namePatterns = [
    /(?:my name is|i am|i'm|this is|call me)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
    /(?:name|naam)[\s:]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
  ];
  for (const pattern of namePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      lead.name = match[1].trim();
      break;
    }
  }

  // Extract phone number
  const phonePatterns = [
    /(?:phone|mobile|contact|number|whatsapp|call me at|reach me at)[\s:]*([+]?\d[\d\s-]{8,14}\d)/i,
    /\b([+]?91[\s-]?\d{10})\b/,
    /\b(\d{10})\b/,
  ];
  for (const pattern of phonePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      const cleaned = match[1].replace(/[\s-]/g, '');
      if (cleaned.length >= 10 && cleaned.length <= 13) {
        lead.phone = cleaned;
        lead.whatsapp = cleaned;
        break;
      }
    }
  }

  // Extract event date
  const datePatterns = [
    /(?:date|when|on)\s*(?:is|:)?\s*(\d{1,2}[\s/-]\w+[\s/-]\d{2,4})/i,
    /(?:date|when|on)\s*(?:is|:)?\s*(\d{1,2}(?:st|nd|rd|th)?\s+\w+(?:\s+\d{4})?)/i,
    /(\w+\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{4})/i,
    /(\d{1,2}\/\d{1,2}\/\d{2,4})/,
  ];
  for (const pattern of datePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      lead.eventDate = match[1].trim();
      break;
    }
  }

  // Extract venue
  const venuePatterns = [
    /(?:venue|location|place|hall|at)\s*(?:is|:|-|at)?\s*([A-Z][A-Za-z\s]+(?:hall|garden|resort|hotel|palace|banquet|farm|lawn|club|venue))/i,
    /(?:venue|location|place|hall)\s*(?:is|:|-|at)?\s*([A-Za-z\s]{3,40})/i,
  ];
  for (const pattern of venuePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      lead.venue = match[1].trim();
      break;
    }
  }

  // Extract guest count
  const guestPatterns = [
    /(\d+)\s*(?:guests|people|attendees|persons|log|logo)/i,
    /(?:guests?|people|attendees?|persons?)\s*(?:around|about|approximately|nearly|roughly)?\s*(\d+)/i,
    /(?:around|about|approximately|nearly|roughly)\s*(\d+)\s*(?:guests|people|attendees|persons)/i,
  ];
  for (const pattern of guestPatterns) {
    const match = fullText.match(pattern);
    if (match) {
      const count = parseInt(match[1] || match[2], 10);
      if (count > 0 && count < 100000) {
        lead.guestCount = count;
        break;
      }
    }
  }

  // Extract budget
  const budgetPatterns = [
    /(?:budget|spend|afford|looking at|range)\s*(?:is|:|-|of|around|about)?\s*(?:INR|Rs\.?|₹)?\s*([\d,]+(?:\s*(?:lakh|lac|L|k|crore|cr))?(?:\s*(?:to|-)\s*(?:INR|Rs\.?|₹)?\s*[\d,]+(?:\s*(?:lakh|lac|L|k|crore|cr))?)?)/i,
    /(?:INR|Rs\.?|₹)\s*([\d,]+(?:\s*(?:lakh|lac|L|k|crore|cr))?)/i,
  ];
  for (const pattern of budgetPatterns) {
    const match = fullText.match(pattern);
    if (match) {
      lead.budgetRange = match[1].trim();
      break;
    }
  }

  // Extract event type
  const eventTypeMap: Record<string, EventType> = {
    wedding: EventType.Wedding,
    shaadi: EventType.Wedding,
    marriage: EventType.Wedding,
    nikah: EventType.Nikah,
    nikkah: EventType.Nikah,
    walima: EventType.Nikah,
    engagement: EventType.Engagement,
    sagai: EventType.Engagement,
    roka: EventType.Engagement,
    haldi: EventType.HaldiMehendi,
    mehendi: EventType.HaldiMehendi,
    mehndi: EventType.HaldiMehendi,
    sangeet: EventType.HaldiMehendi,
    reception: EventType.Reception,
    corporate: EventType.Corporate,
    office: EventType.Corporate,
    company: EventType.Corporate,
  };

  const lowerText = fullText.toLowerCase();
  for (const [keyword, type] of Object.entries(eventTypeMap)) {
    if (lowerText.includes(keyword)) {
      lead.eventType = type;
      break;
    }
  }

  // Extract theme
  const themePatterns = [
    /(?:theme|style)\s*(?:is|:|-|should be)?\s*(royal|rustic|minimalist|floral|vintage|modern|traditional|contemporary|bohemian|classic|elegant|luxury)/i,
  ];
  for (const pattern of themePatterns) {
    const match = fullText.match(pattern);
    if (match) {
      lead.theme = match[1].trim();
      break;
    }
  }

  return lead;
}

export function identifyMissingFields(lead: Partial<Lead>): string[] {
  const requiredFields: Array<{ key: keyof Lead; label: string }> = [
    { key: 'name', label: 'name' },
    { key: 'phone', label: 'phone number' },
    { key: 'eventType', label: 'event type' },
    { key: 'eventDate', label: 'event date' },
    { key: 'guestCount', label: 'guest count' },
    { key: 'budgetRange', label: 'budget range' },
  ];

  const missing: string[] = [];
  for (const field of requiredFields) {
    if (!lead[field.key]) {
      missing.push(field.label);
    }
  }

  return missing;
}
