export enum LeadStatus {
  New = 'new',
  Contacted = 'contacted',
  Qualified = 'qualified',
  Booked = 'booked',
  Lost = 'lost',
}

export enum LeadScore {
  Hot = 'hot',
  Medium = 'medium',
  Low = 'low',
}

export enum ChatIntent {
  Greeting = 'greeting',
  VenueInquiry = 'venue_inquiry',
  DateAvailability = 'date_availability',
  PricingQuestion = 'pricing_question',
  PackageInfo = 'package_info',
  Booking = 'booking',
  Customization = 'customization',
  ContactRequest = 'contact_request',
  Testimonial = 'testimonial',
  FAQ = 'faq',
  Farewell = 'farewell',
}

export enum EventType {
  Wedding = 'wedding',
  Engagement = 'engagement',
  Reception = 'reception',
  Rehearsal = 'rehearsal',
  Shower = 'shower',
  Bachelor = 'bachelor',
  Bachelorette = 'bachelorette',
  Anniversary = 'anniversary',
  Other = 'other',
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface Lead {
  id: string;
  name: string;
  phone?: string;
  whatsapp?: string;
  eventType?: EventType;
  eventDate?: string;
  venue?: string;
  guestCount?: number;
  budgetRange?: string;
  theme?: string;
  specialRequirements?: string;
  status: LeadStatus;
  score: LeadScore;
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  leadId?: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}
