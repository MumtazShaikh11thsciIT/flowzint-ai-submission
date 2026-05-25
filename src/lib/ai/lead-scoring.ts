import { Lead, LeadScore } from '@/types';

interface ScoringResult {
  score: LeadScore;
  reasoning: string;
}

const BOOKING_INTENT_PHRASES = [
  'want to book',
  'ready to book',
  'finalize',
  'confirm booking',
  'let\'s do it',
  'proceed',
  'sign up',
  'reserve',
  'want to hire',
  'need your services',
  'lock the date',
  'interested in booking',
];

function parseBudgetToNumber(budgetRange: string): number {
  const lower = budgetRange.toLowerCase();

  let value = 0;
  const numericMatch = lower.match(/([\d,]+)/);
  if (numericMatch) {
    value = parseInt(numericMatch[1].replace(/,/g, ''), 10);
  }

  if (lower.includes('lakh') || lower.includes('lac') || lower.includes('l')) {
    value = value * 100000;
  } else if (lower.includes('crore') || lower.includes('cr')) {
    value = value * 10000000;
  } else if (lower.includes('k')) {
    value = value * 1000;
  }

  return value;
}

function isEventWithin30Days(eventDate: string): boolean {
  try {
    const now = new Date();
    const parsed = new Date(eventDate);
    if (isNaN(parsed.getTime())) {
      return false;
    }
    const diffDays = (parsed.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays > 0 && diffDays <= 30;
  } catch {
    return false;
  }
}

export function qualifyLead(lead: Partial<Lead>, conversationText?: string): ScoringResult {
  const hotIndicators: string[] = [];
  const mediumIndicators: string[] = [];
  const reasons: string[] = [];

  // Budget analysis
  if (lead.budgetRange) {
    const budget = parseBudgetToNumber(lead.budgetRange);
    if (budget >= 200000) {
      hotIndicators.push('High budget (>2L INR)');
    } else if (budget > 0) {
      mediumIndicators.push('Budget mentioned');
    }
  }

  // Urgency analysis
  if (lead.eventDate) {
    if (isEventWithin30Days(lead.eventDate)) {
      hotIndicators.push('Event within 30 days');
    } else {
      mediumIndicators.push('Event date provided');
    }
  }

  // Guest count analysis
  if (lead.guestCount) {
    if (lead.guestCount > 200) {
      hotIndicators.push('Large event (>200 guests)');
    } else if (lead.guestCount > 50) {
      mediumIndicators.push('Medium-sized event');
    }
  }

  // Booking intent analysis
  if (conversationText) {
    const lowerText = conversationText.toLowerCase();
    for (const phrase of BOOKING_INTENT_PHRASES) {
      if (lowerText.includes(phrase)) {
        hotIndicators.push('Explicit booking intent detected');
        break;
      }
    }
  }

  // Information completeness
  const fieldsProvided = [
    lead.name,
    lead.phone,
    lead.eventType,
    lead.eventDate,
    lead.venue,
    lead.guestCount,
    lead.budgetRange,
  ].filter(Boolean).length;

  if (fieldsProvided >= 5) {
    mediumIndicators.push('Highly engaged (5+ fields provided)');
  } else if (fieldsProvided >= 3) {
    mediumIndicators.push('Moderately engaged (3+ fields provided)');
  }

  // Determine final score
  let score: LeadScore;
  if (hotIndicators.length >= 2) {
    score = LeadScore.Hot;
    reasons.push(...hotIndicators);
  } else if (hotIndicators.length === 1) {
    score = LeadScore.Medium;
    reasons.push(...hotIndicators, ...mediumIndicators);
  } else if (mediumIndicators.length >= 2) {
    score = LeadScore.Medium;
    reasons.push(...mediumIndicators);
  } else {
    score = LeadScore.Low;
    reasons.push('Limited information or engagement so far');
  }

  return {
    score,
    reasoning: reasons.join('; '),
  };
}
