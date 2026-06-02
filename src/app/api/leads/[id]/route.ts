import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getLead, updateLead } from '@/lib/supabase/leads';
import { getConversations } from '@/lib/supabase/conversations';
import { LeadStatus, LeadScore, EventType } from '@/types';

const LeadUpdateSchema = z.object({
  status: z.nativeEnum(LeadStatus).optional(),
  score: z.nativeEnum(LeadScore).optional(),
  name: z.string().min(1).max(100).optional(),
  phone: z.string().max(20).optional(),
  whatsapp: z.string().max(20).optional(),
  eventType: z.nativeEnum(EventType).optional(),
  eventDate: z.string().max(50).optional(),
  venue: z.string().max(200).optional(),
  guestCount: z.number().int().positive().max(100000).optional(),
  budgetRange: z.string().max(100).optional(),
  theme: z.string().max(100).optional(),
  specialRequirements: z.string().max(1000).optional(),
}).strict();

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const lead = await getLead(id);

    if (!lead) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    const conversations = await getConversations({ leadId: id });

    return NextResponse.json({ lead, conversations });
  } catch (error) {
    console.error('Error getting lead:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const parseResult = LeadUpdateSchema.safeParse(body);
    if (!parseResult.success) {
      return NextResponse.json(
        { error: 'Invalid request body', details: parseResult.error.issues },
        { status: 400 }
      );
    }

    const existing = await getLead(id);
    if (!existing) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    const lead = await updateLead(id, parseResult.data);

    if (!lead) {
      return NextResponse.json(
        { error: 'Failed to update lead' },
        { status: 500 }
      );
    }

    return NextResponse.json(lead);
  } catch (error) {
    console.error('Error updating lead:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const existing = await getLead(id);
    if (!existing) {
      return NextResponse.json(
        { error: 'Lead not found' },
        { status: 404 }
      );
    }

    const lead = await updateLead(id, { status: LeadStatus.Lost });

    if (!lead) {
      return NextResponse.json(
        { error: 'Failed to delete lead' },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: 'Lead marked as lost' });
  } catch (error) {
    console.error('Error deleting lead:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
