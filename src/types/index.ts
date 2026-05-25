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
  WeddingDecoration = 'wedding_decoration',
  NikahPlanning = 'nikah_planning',
  EngagementDecoration = 'engagement_decoration',
  HaldiMehendiSetup = 'haldi_mehendi_setup',
  ReceptionPlanning = 'reception_planning',
  VenueDecoration = 'venue_decoration',
  PricingInquiry = 'pricing_inquiry',
  AvailabilityInquiry = 'availability_inquiry',
  ThemeConsultation = 'theme_consultation',
  BookingConsultation = 'booking_consultation',
  CorporateEvent = 'corporate_event',
}

export enum EventType {
  Wedding = 'wedding',
  Nikah = 'nikah',
  Engagement = 'engagement',
  HaldiMehendi = 'haldi_mehendi',
  Reception = 'reception',
  VenueDecoration = 'venue_decoration',
  Corporate = 'corporate',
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
