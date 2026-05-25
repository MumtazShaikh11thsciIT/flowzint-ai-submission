import { createServerSupabaseClient } from '@/lib/supabase';
import { Lead, LeadStatus, LeadScore } from '@/types';

export async function createLead(data: Partial<Lead>): Promise<Lead | null> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return null;
    const { data: row, error } = await supabase
      .from('leads')
      .insert({
        name: data.name || 'Unknown',
        phone: data.phone || null,
        whatsapp: data.whatsapp || null,
        event_type: data.eventType || null,
        event_date: data.eventDate || null,
        venue: data.venue || null,
        guest_count: data.guestCount || null,
        budget_range: data.budgetRange || null,
        theme: data.theme || null,
        special_requirements: data.specialRequirements || null,
        status: data.status || 'new',
        score: data.score || 'low',
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating lead:', error);
      return null;
    }

    return mapLead(row);
  } catch (error) {
    console.error('Error creating lead:', error);
    return null;
  }
}

export async function updateLead(id: string, data: Partial<Lead>): Promise<Lead | null> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return null;
    const updateData: Record<string, unknown> = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.phone !== undefined) updateData.phone = data.phone;
    if (data.whatsapp !== undefined) updateData.whatsapp = data.whatsapp;
    if (data.eventType !== undefined) updateData.event_type = data.eventType;
    if (data.eventDate !== undefined) updateData.event_date = data.eventDate;
    if (data.venue !== undefined) updateData.venue = data.venue;
    if (data.guestCount !== undefined) updateData.guest_count = data.guestCount;
    if (data.budgetRange !== undefined) updateData.budget_range = data.budgetRange;
    if (data.theme !== undefined) updateData.theme = data.theme;
    if (data.specialRequirements !== undefined) updateData.special_requirements = data.specialRequirements;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.score !== undefined) updateData.score = data.score;

    const { data: row, error } = await supabase
      .from('leads')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating lead:', error);
      return null;
    }

    return mapLead(row);
  } catch (error) {
    console.error('Error updating lead:', error);
    return null;
  }
}

export async function getLead(id: string): Promise<Lead | null> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error getting lead:', error);
      return null;
    }

    return mapLead(data);
  } catch (error) {
    console.error('Error getting lead:', error);
    return null;
  }
}

export async function getLeads(filters?: {
  status?: LeadStatus;
  score?: LeadScore;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<{ leads: Lead[]; total: number }> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return { leads: [], total: 0 };
    let query = supabase
      .from('leads')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.score) {
      query = query.eq('score', filters.score);
    }
    if (filters?.search) {
      query = query.or(
        `name.ilike.%${filters.search}%,phone.ilike.%${filters.search}%,event_type.ilike.%${filters.search}%`
      );
    }

    const limit = filters?.limit || 50;
    const offset = filters?.offset || 0;
    query = query.range(offset, offset + limit - 1);

    const { data, error, count } = await query;

    if (error) {
      console.error('Error getting leads:', error);
      return { leads: [], total: 0 };
    }

    return {
      leads: (data || []).map(mapLead),
      total: count || 0,
    };
  } catch (error) {
    console.error('Error getting leads:', error);
    return { leads: [], total: 0 };
  }
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase
      .from('leads')
      .update({ status })
      .eq('id', id);

    if (error) {
      console.error('Error updating lead status:', error);
    }
  } catch (error) {
    console.error('Error updating lead status:', error);
  }
}

export async function updateLeadScore(id: string, score: LeadScore): Promise<void> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase
      .from('leads')
      .update({ score })
      .eq('id', id);

    if (error) {
      console.error('Error updating lead score:', error);
    }
  } catch (error) {
    console.error('Error updating lead score:', error);
  }
}

function mapLead(row: Record<string, unknown>): Lead {
  return {
    id: row.id as string,
    name: row.name as string,
    phone: row.phone as string | undefined,
    whatsapp: row.whatsapp as string | undefined,
    eventType: row.event_type as Lead['eventType'],
    eventDate: row.event_date as string | undefined,
    venue: row.venue as string | undefined,
    guestCount: row.guest_count as number | undefined,
    budgetRange: row.budget_range as string | undefined,
    theme: row.theme as string | undefined,
    specialRequirements: row.special_requirements as string | undefined,
    status: row.status as LeadStatus,
    score: row.score as LeadScore,
    createdAt: new Date(row.created_at as string),
    updatedAt: new Date(row.updated_at as string),
  };
}
