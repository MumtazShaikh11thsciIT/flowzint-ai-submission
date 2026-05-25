import { createServerSupabaseClient } from '@/lib/supabase';
import { Conversation, Message } from '@/types';

export async function createConversation(leadId?: string): Promise<Conversation | null> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('conversations')
      .insert({
        lead_id: leadId || null,
        messages: [],
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating conversation:', error);
      return null;
    }

    return mapConversation(data);
  } catch (error) {
    console.error('Error creating conversation:', error);
    return null;
  }
}

export async function getOrCreateConversation(conversationId?: string, leadId?: string): Promise<Conversation | null> {
  if (conversationId) {
    const existing = await getConversation(conversationId);
    if (existing) return existing;
  }
  return createConversation(leadId);
}

export async function updateConversationLeadId(conversationId: string, leadId: string): Promise<void> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return;
    const { error } = await supabase
      .from('conversations')
      .update({ lead_id: leadId })
      .eq('id', conversationId);

    if (error) {
      console.error('Error updating conversation lead_id:', error);
    }
  } catch (error) {
    console.error('Error updating conversation lead_id:', error);
  }
}

export async function addMessage(conversationId: string, message: Message): Promise<void> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return;

    const { data: existing, error: fetchError } = await supabase
      .from('conversations')
      .select('messages')
      .eq('id', conversationId)
      .single();

    if (fetchError) {
      console.error('Error fetching conversation for message:', fetchError);
      return;
    }

    const messages = existing?.messages || [];
    messages.push({
      id: message.id,
      role: message.role,
      content: message.content,
      timestamp: message.timestamp,
      metadata: message.metadata || {},
    });

    const { error } = await supabase
      .from('conversations')
      .update({ messages })
      .eq('id', conversationId);

    if (error) {
      console.error('Error adding message:', error);
    }
  } catch (error) {
    console.error('Error adding message:', error);
  }
}

export async function getConversation(id: string): Promise<Conversation | null> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error getting conversation:', error);
      return null;
    }

    return mapConversation(data);
  } catch (error) {
    console.error('Error getting conversation:', error);
    return null;
  }
}

export async function getConversations(filters?: {
  leadId?: string;
  limit?: number;
  offset?: number;
}): Promise<Conversation[]> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return [];
    let query = supabase
      .from('conversations')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.leadId) {
      query = query.eq('lead_id', filters.leadId);
    }
    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error getting conversations:', error);
      return [];
    }

    return (data || []).map(mapConversation);
  } catch (error) {
    console.error('Error getting conversations:', error);
    return [];
  }
}

export async function getConversationLeadId(conversationId: string): Promise<string | null> {
  try {
    const supabase = createServerSupabaseClient();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from('conversations')
      .select('lead_id')
      .eq('id', conversationId)
      .single();

    if (error) {
      console.error('Error getting conversation lead_id:', error);
      return null;
    }

    return (data?.lead_id as string) || null;
  } catch (error) {
    console.error('Error getting conversation lead_id:', error);
    return null;
  }
}

function mapConversation(row: Record<string, unknown>): Conversation {
  return {
    id: row.id as string,
    leadId: row.lead_id as string | undefined,
    messages: (row.messages as Message[]) || [],
    createdAt: new Date(row.created_at as string),
    updatedAt: new Date(row.updated_at as string),
  };
}
