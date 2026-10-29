export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_settings: {
        Row: {
          key: string
          value: Json
        }
        Insert: {
          key: string
          value: Json
        }
        Update: {
          key?: string
          value?: Json
        }
        Relationships: []
      }
      ask_usage: {
        Row: {
          created_at: string
          id: string
          lang: string
          source: string
          subject: string
        }
        Insert: {
          created_at?: string
          id?: string
          lang: string
          source: string
          subject: string
        }
        Update: {
          created_at?: string
          id?: string
          lang?: string
          source?: string
          subject?: string
        }
        Relationships: []
      }
      feedback: {
        Row: {
          created_at: string
          id: string
          kind: string
          lang: string
          rating: number
          ref: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          kind: string
          lang: string
          rating: number
          ref: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          lang?: string
          rating?: number
          ref?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "feedback_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      library_generation_state: {
        Row: {
          id: string
          lease_until: string | null
          pause_reason: string | null
        }
        Insert: {
          id?: string
          lease_until?: string | null
          pause_reason?: string | null
        }
        Update: {
          id?: string
          lease_until?: string | null
          pause_reason?: string | null
        }
        Relationships: []
      }
      perfumes: {
        Row: {
          base_notes: string[]
          bestseller_rank: number | null
          brand: string
          currency: string
          details_pending: boolean
          heart_notes: string[]
          id: string
          image_url: string | null
          intensity: number
          mood_tags: string[]
          name: string
          name_vi: string | null
          price: number
          review_note: string | null
          sample_price: number | null
          scent_family: string
          size_ml: number
          smell_words: string[] | null
          sold_out: boolean
          story_hook: string | null
          story_vi: string | null
          style: string
          top_notes: string[]
          updated_at: string
        }
        Insert: {
          base_notes?: string[]
          bestseller_rank?: number | null
          brand?: string
          currency?: string
          details_pending?: boolean
          heart_notes?: string[]
          id: string
          image_url?: string | null
          intensity: number
          mood_tags?: string[]
          name: string
          name_vi?: string | null
          price: number
          review_note?: string | null
          sample_price?: number | null
          scent_family: string
          size_ml: number
          smell_words?: string[] | null
          sold_out?: boolean
          story_hook?: string | null
          story_vi?: string | null
          style: string
          top_notes?: string[]
          updated_at?: string
        }
        Update: {
          base_notes?: string[]
          bestseller_rank?: number | null
          brand?: string
          currency?: string
          details_pending?: boolean
          heart_notes?: string[]
          id?: string
          image_url?: string | null
          intensity?: number
          mood_tags?: string[]
          name?: string
          name_vi?: string | null
          price?: number
          review_note?: string | null
          sample_price?: number | null
          scent_family?: string
          size_ml?: number
          smell_words?: string[] | null
          sold_out?: boolean
          story_hook?: string | null
          story_vi?: string | null
          style?: string
          top_notes?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          display_name: string
          id: string
          language: string
        }
        Insert: {
          display_name?: string
          id: string
          language?: string
        }
        Update: {
          display_name?: string
          id?: string
          language?: string
        }
        Relationships: []
      }
      readings: {
        Row: {
          cost: string
          created_at: string | null
          house: number
          id: number
          language: string
          model: string | null
          perfume_id: string
          planet: string
          scent: string
          sign: string
          truth: string
        }
        Insert: {
          cost: string
          created_at?: string | null
          house: number
          id?: number
          language: string
          model?: string | null
          perfume_id: string
          planet: string
          scent: string
          sign: string
          truth: string
        }
        Update: {
          cost?: string
          created_at?: string | null
          house?: number
          id?: number
          language?: string
          model?: string | null
          perfume_id?: string
          planet?: string
          scent?: string
          sign?: string
          truth?: string
        }
        Relationships: []
      }
      saved_capsules: {
        Row: {
          chart_id: string
          created_at: string
          id: string
          perfume_ids: string[]
          ritual_id: string
          user_id: string
        }
        Insert: {
          chart_id: string
          created_at?: string
          id?: string
          perfume_ids: string[]
          ritual_id: string
          user_id: string
        }
        Update: {
          chart_id?: string
          created_at?: string
          id?: string
          perfume_ids?: string[]
          ritual_id?: string
          user_id?: string
        }
        Relationships: []
      }
      saved_charts: {
        Row: {
          chart: Json
          created_at: string
          id: string
          nickname: string
          prefs: Json
          user_id: string
        }
        Insert: {
          chart: Json
          created_at?: string
          id: string
          nickname?: string
          prefs?: Json
          user_id?: string
        }
        Update: {
          chart?: Json
          created_at?: string
          id?: string
          nickname?: string
          prefs?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_charts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_rituals: {
        Row: {
          completed_steps: number
          created_at: string
          ritual_id: string
          user_id: string
        }
        Insert: {
          completed_steps?: number
          created_at?: string
          ritual_id: string
          user_id?: string
        }
        Update: {
          completed_steps?: number
          created_at?: string
          ritual_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "saved_rituals_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      skills_manifest: {
        Row: {
          domains: string[]
          enabled: boolean
          id: string
          kind: string
          name: string
          path: string
          priority: number
          risky: boolean
          size_kb: number
          skill_set: string
          updated_at: string
        }
        Insert: {
          domains?: string[]
          enabled?: boolean
          id?: string
          kind?: string
          name: string
          path: string
          priority?: number
          risky?: boolean
          size_kb?: number
          skill_set: string
          updated_at?: string
        }
        Update: {
          domains?: string[]
          enabled?: boolean
          id?: string
          kind?: string
          name?: string
          path?: string
          priority?: number
          risky?: boolean
          size_kb?: number
          skill_set?: string
          updated_at?: string
        }
        Relationships: []
      }
      text_library: {
        Row: {
          body: string
          created_at: string
          flags: string[]
          id: string
          key: string
          kind: string
          lang: string
          model: string
          status: string
          updated_at: string
        }
        Insert: {
          body?: string
          created_at?: string
          flags?: string[]
          id?: string
          key: string
          kind: string
          lang: string
          model?: string
          status?: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          flags?: string[]
          id?: string
          key?: string
          kind?: string
          lang?: string
          model?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          role: string
          user_id: string
        }
        Insert: {
          role: string
          user_id: string
        }
        Update: {
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      acquire_library_generation: { Args: never; Returns: boolean }
      delete_my_natal_data: { Args: never; Returns: undefined }
      has_role: { Args: { role: string; user_id: string }; Returns: boolean }
      no_private_birth_fields: { Args: { payload: Json }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
