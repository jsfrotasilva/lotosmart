/**
 * LotoSmart - Tipos do Supabase
 * 
 * Tipos TypeScript gerados para as tabelas do Supabase.
 * Estes tipos garantem type-safety em todas as operações do banco.
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      // Tabela de Jogos
      games: {
        Row: {
          id: string;
          user_id: string;
          lottery_type: string;
          numbers: number[];
          contest_number: number | null;
          checked: boolean;
          hits: number;
          prize_amount: number;
          ticket_image_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          lottery_type: string;
          numbers: number[];
          contest_number?: number | null;
          checked?: boolean;
          hits?: number;
          prize_amount?: number;
          ticket_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lottery_type?: string;
          numbers?: number[];
          contest_number?: number | null;
          checked?: boolean;
          hits?: number;
          prize_amount?: number;
          ticket_image_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };

      // Tabela de Notificações
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          message: string;
          read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          type: string;
          title: string;
          message: string;
          read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          message?: string;
          read?: boolean;
          created_at?: string;
        };
      };

      // Tabela de Resultados das Loterias (cache)
      lottery_results: {
        Row: {
          id: string;
          lottery_type: string;
          contest_number: number;
          numbers: number[];
          date: string;
          prize_amount: number;
          winners: number;
          accumulated: boolean;
          next_prize_estimate: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          lottery_type: string;
          contest_number: number;
          numbers: number[];
          date: string;
          prize_amount: number;
          winners?: number;
          accumulated?: boolean;
          next_prize_estimate?: number | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          lottery_type?: string;
          contest_number?: number;
          numbers?: number[];
          date?: string;
          prize_amount?: number;
          winners?: number;
          accumulated?: boolean;
          next_prize_estimate?: number | null;
          created_at?: string;
        };
      };

      // Perfis de usuários (extensão do auth.users)
      profiles: {
        Row: {
          id: string;
          name: string;
          avatar_url: string | null;
          notifications_enabled: boolean;
          favorite_lottery: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          avatar_url?: string | null;
          notifications_enabled?: boolean;
          favorite_lottery?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          avatar_url?: string | null;
          notifications_enabled?: boolean;
          favorite_lottery?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };

    Views: {
      [_ in never]: never;
    };

    Functions: {
      [_ in never]: never;
    };

    Enums: {
      lottery_type: 'megasena' | 'lotofacil' | 'quina' | 'lotomania' | 'duplasena' | 'timemania' | 'diadesorte' | 'supersete';
      notification_type: 'result' | 'win' | 'reminder' | 'system';
    };

    CompositeTypes: {
      [_ in never]: never;
    };
  };
}

// Tipos de conveniência
export type Tables<T extends keyof Database['public']['Tables']> = 
  Database['public']['Tables'][T]['Row'];

export type InsertTables<T extends keyof Database['public']['Tables']> = 
  Database['public']['Tables'][T]['Insert'];

export type UpdateTables<T extends keyof Database['public']['Tables']> = 
  Database['public']['Tables'][T]['Update'];

// Tipos específicos
export type Game = Tables<'games'>;
export type Notification = Tables<'notifications'>;
export type LotteryResult = Tables<'lottery_results'>;
export type Profile = Tables<'profiles'>;

// Tipos para inserção
export type NewGame = InsertTables<'games'>;
export type NewNotification = InsertTables<'notifications'>;
export type NewLotteryResult = InsertTables<'lottery_results'>;

// Tipos para atualização
export type GameUpdate = UpdateTables<'games'>;
export type NotificationUpdate = UpdateTables<'notifications'>;
