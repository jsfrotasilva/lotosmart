/**
 * LotoSmart - Configuração do Supabase
 * 
 * Este arquivo configura o cliente Supabase para autenticação,
 * banco de dados e storage.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Configurações do Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';

// Verificar se as credenciais foram configuradas
export const isSupabaseConfigured = () => {
  return supabaseUrl !== 'https://demo.supabase.co' && supabaseAnonKey !== 'demo-key';
};

// Criar cliente Supabase
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// ============================================
// AUTENTICAÇÃO
// ============================================
export const auth = {
  // Cadastrar novo usuário
  signUp: async (email: string, password: string, name: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name },
      },
    });
    return { data, error };
  },

  // Login com email e senha
  signIn: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  },

  // Login com Google
  signInWithGoogle: async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/`,
      },
    });
    return { data, error };
  },

  // Logout
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Recuperar senha
  resetPassword: async (email: string) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { data, error };
  },

  // Atualizar senha
  updatePassword: async (newPassword: string) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    return { data, error };
  },

  // Obter sessão atual
  getSession: async () => {
    const { data, error } = await supabase.auth.getSession();
    return { session: data.session, error };
  },

  // Obter usuário atual
  getUser: async () => {
    const { data, error } = await supabase.auth.getUser();
    return { user: data.user, error };
  },

  // Listener de mudanças de autenticação
  onAuthStateChange: (callback: (event: string, session: any) => void) => {
    return supabase.auth.onAuthStateChange(callback);
  },
};

// ============================================
// BANCO DE DADOS - JOGOS
// ============================================
export const gamesDb = {
  // Listar todos os jogos do usuário
  list: async () => {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: false });
    return { data: data || [], error };
  },

  // Buscar jogo por ID
  getById: async (id: string) => {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .eq('id', id)
      .single();
    return { data, error };
  },

  // Criar novo jogo
  create: async (game: {
    lottery_type: string;
    numbers: number[];
    contest_number?: number;
  }) => {
    const { data, error } = await supabase
      .from('games')
      .insert(game)
      .select()
      .single();
    return { data, error };
  },

  // Atualizar jogo
  update: async (id: string, updates: {
    checked?: boolean;
    hits?: number;
    prize_amount?: number;
  }) => {
    const { data, error } = await supabase
      .from('games')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    return { data, error };
  },

  // Deletar jogo
  delete: async (id: string) => {
    const { error } = await supabase
      .from('games')
      .delete()
      .eq('id', id);
    return { error };
  },

  // Buscar jogos não conferidos
  getUnchecked: async () => {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .eq('checked', false)
      .order('created_at', { ascending: false });
    return { data: data || [], error };
  },

  // Buscar jogos premiados
  getWinning: async () => {
    const { data, error } = await supabase
      .from('games')
      .select('*')
      .gt('prize_amount', 0)
      .order('prize_amount', { ascending: false });
    return { data: data || [], error };
  },
};

// ============================================
// BANCO DE DADOS - NOTIFICAÇÕES
// ============================================
export const notificationsDb = {
  // Listar todas
  list: async () => {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });
    return { data: data || [], error };
  },

  // Criar
  create: async (notification: {
    type: string;
    title: string;
    message: string;
  }) => {
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single();
    return { data, error };
  },

  // Marcar como lida
  markAsRead: async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id);
    return { error };
  },

  // Marcar todas como lidas
  markAllAsRead: async () => {
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('read', false);
    return { error };
  },

  // Deletar
  delete: async (id: string) => {
    const { error } = await supabase
      .from('notifications')
      .delete()
      .eq('id', id);
    return { error };
  },

  // Contar não lidas
  countUnread: async () => {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('read', false);
    return { count: count || 0, error };
  },
};

// ============================================
// BANCO DE DADOS - RESULTADOS
// ============================================
export const resultsDb = {
  // Buscar último resultado
  getLatest: async (lotteryType: string) => {
    const { data, error } = await supabase
      .from('lottery_results')
      .select('*')
      .eq('lottery_type', lotteryType)
      .order('contest_number', { ascending: false })
      .limit(1)
      .single();
    return { data, error };
  },

  // Buscar histórico
  getHistory: async (lotteryType: string, limit = 50) => {
    const { data, error } = await supabase
      .from('lottery_results')
      .select('*')
      .eq('lottery_type', lotteryType)
      .order('contest_number', { ascending: false })
      .limit(limit);
    return { data: data || [], error };
  },

  // Salvar resultado
  save: async (result: {
    lottery_type: string;
    contest_number: number;
    numbers: number[];
    date: string;
    prize_amount: number;
    winners?: number;
    accumulated?: boolean;
  }) => {
    const { data, error } = await supabase
      .from('lottery_results')
      .upsert(result, { onConflict: 'lottery_type,contest_number' })
      .select()
      .single();
    return { data, error };
  },
};

// ============================================
// STORAGE - FOTOS DE BILHETES
// ============================================
export const storage = {
  // Upload de foto
  uploadTicket: async (file: File, userId: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('tickets')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });
    
    if (error) return { url: null, path: null, error };
    
    const { data: urlData } = supabase.storage
      .from('tickets')
      .getPublicUrl(fileName);
    
    return { url: urlData.publicUrl, path: fileName, error: null };
  },

  // Deletar foto
  deleteTicket: async (filePath: string) => {
    const { error } = await supabase.storage
      .from('tickets')
      .remove([filePath]);
    return { error };
  },
};

// ============================================
// REALTIME - TEMPO REAL
// ============================================
export const realtime = {
  // Escutar novos resultados
  subscribeToResults: (callback: (result: any) => void) => {
    return supabase
      .channel('lottery_results_changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'lottery_results' },
        (payload) => callback(payload.new)
      )
      .subscribe();
  },

  // Escutar notificações
  subscribeToNotifications: (userId: string, callback: (notification: any) => void) => {
    return supabase
      .channel(`notifications_${userId}`)
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => callback(payload.new)
      )
      .subscribe();
  },

  // Cancelar inscrição
  unsubscribe: (channel: any) => {
    supabase.removeChannel(channel);
  },
};

export default supabase;
