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
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          value?: NonNullable<Json>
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
        ComputedFields: never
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
      consultation_bookings: {
        Row: {
          contact_email: string | null
          created_at: string
          credit_applied_vnd: number
          duration_min: number
          full_name: string
          id: string
          meeting_link: string | null
          price_vnd: number
          questions: string
          slot_at: string
          status: string
          user_id: string
          zalo: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          credit_applied_vnd?: number
          duration_min?: number
          full_name: string
          id?: string
          meeting_link?: string | null
          price_vnd: number
          questions?: string
          slot_at: string
          status?: string
          user_id: string
          zalo?: string
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          credit_applied_vnd?: number
          duration_min?: number
          full_name?: string
          id?: string
          meeting_link?: string | null
          price_vnd?: number
          questions?: string
          slot_at?: string
          status?: string
          user_id?: string
          zalo?: string
        }
        Relationships: []
      }
      entitlements: {
        Row: {
          credit_vnd: number
          premium: boolean
          premium_since: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          credit_vnd?: number
          premium?: boolean
          premium_since?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          credit_vnd?: number
          premium?: boolean
          premium_since?: string | null
          updated_at?: string
          user_id?: string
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
        ComputedFields: never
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
      guarantee_claims: {
        Row: {
          created_at: string
          credit_vnd: number
          decided_at: string | null
          id: string
          order_id: string
          reason: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credit_vnd?: number
          decided_at?: string | null
          id?: string
          order_id: string
          reason: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          credit_vnd?: number
          decided_at?: string | null
          id?: string
          order_id?: string
          reason?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "guarantee_claims_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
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
        ComputedFields: never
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
      orders: {
        Row: {
          amount_vnd: number
          booking_id: string | null
          created_at: string
          id: string
          kind: string
          paid_at: string | null
          paid_vnd: number
          sepay_tx_id: number | null
          status: string
          transfer_code: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_vnd: number
          booking_id?: string | null
          created_at?: string
          id?: string
          kind: string
          paid_at?: string | null
          paid_vnd?: number
          sepay_tx_id?: number | null
          status?: string
          transfer_code: string
          user_id: string
        }
        Update: {
          amount_vnd?: number
          booking_id?: string | null
          created_at?: string
          id?: string
          kind?: string
          paid_at?: string | null
          paid_vnd?: number
          sepay_tx_id?: number | null
          status?: string
          transfer_code?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "consultation_bookings"
            referencedColumns: ["id"]
          },
        ]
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
        ComputedFields: never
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
        ComputedFields: never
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
      reading_cache: {
        Row: {
          created_at: string
          key: string
          lines: NonNullable<Json>
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          key: string
          lines: NonNullable<Json>
          title: string
        }
        Update: {
          created_at?: string
          key?: string
          lines?: NonNullable<Json>
          title?: string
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
        ComputedFields: never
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
      refund_requests: {
        Row: {
          account_holder: string
          account_number: string
          amount_vnd: number
          bank_name: string
          created_at: string
          decided_at: string | null
          id: string
          order_id: string
          reason: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_holder: string
          account_number: string
          amount_vnd: number
          bank_name: string
          created_at?: string
          decided_at?: string | null
          id?: string
          order_id: string
          reason: string
          status?: string
          user_id: string
        }
        Update: {
          account_holder?: string
          account_number?: string
          amount_vnd?: number
          bank_name?: string
          created_at?: string
          decided_at?: string | null
          id?: string
          order_id?: string
          reason?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "refund_requests_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      remedy_shipments: {
        Row: {
          address: string
          cancelled_at: string | null
          capsule: string
          carrier: string
          created_at: string
          full_name: string
          kit_vnd: number
          order_id: string
          phone: string
          province: string
          shipped_at: string | null
          shipping_vnd: number
          tracking_code: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address: string
          cancelled_at?: string | null
          capsule: string
          carrier?: string
          created_at?: string
          full_name: string
          kit_vnd: number
          order_id: string
          phone: string
          province: string
          shipped_at?: string | null
          shipping_vnd: number
          tracking_code?: string | null
          user_id: string
        }
        Update: {
          address?: string
          cancelled_at?: string | null
          capsule?: string
          carrier?: string
          created_at?: string
          full_name?: string
          kit_vnd?: number
          order_id?: string
          phone?: string
          province?: string
          shipped_at?: string | null
          shipping_vnd?: number
          tracking_code?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "remedy_shipments_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      sales_attributions: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_attributions_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "sales_links"
            referencedColumns: ["code"]
          },
        ]
      }
      sales_clicks: {
        Row: {
          code: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          id?: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_clicks_code_fkey"
            columns: ["code"]
            isOneToOne: false
            referencedRelation: "sales_links"
            referencedColumns: ["code"]
          },
        ]
      }
      sales_links: {
        Row: {
          code: string
          created_at: string
          name: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          name: string
        }
        Update: {
          code?: string
          created_at?: string
          name?: string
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
        ComputedFields: never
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
          chart: NonNullable<Json>
          created_at: string
          id: string
          nickname: string
          prefs: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chart: NonNullable<Json>
          created_at?: string
          id: string
          nickname?: string
          prefs?: NonNullable<Json>
          user_id?: string
        }
        Update: {
          chart?: NonNullable<Json>
          created_at?: string
          id?: string
          nickname?: string
          prefs?: NonNullable<Json>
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
        ComputedFields: never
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
      sepay_transactions: {
        Row: {
          id: number
          matched_order: string | null
          payload: NonNullable<Json>
          received_at: string
        }
        ComputedFields: never
        Insert: {
          id: number
          matched_order?: string | null
          payload: NonNullable<Json>
          received_at?: string
        }
        Update: {
          id?: number
          matched_order?: string | null
          payload?: NonNullable<Json>
          received_at?: string
        }
        Relationships: []
      }
      shared_readings: {
        Row: {
          chapters: NonNullable<Json>
          created_at: string
          id: string
          lang: string
          tier: string
        }
        ComputedFields: never
        Insert: {
          chapters: NonNullable<Json>
          created_at?: string
          id?: string
          lang?: string
          tier?: string
        }
        Update: {
          chapters?: NonNullable<Json>
          created_at?: string
          id?: string
          lang?: string
          tier?: string
        }
        Relationships: []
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
        ComputedFields: never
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
      support_inquiries: {
        Row: {
          ai_answer: string | null
          created_at: string
          email: string
          id: string
          lang: string
          message: string
          name: string
          status: string
          ticket: string
          topic: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_answer?: string | null
          created_at?: string
          email: string
          id?: string
          lang?: string
          message: string
          name: string
          status?: string
          ticket?: string
          topic: string
          user_id?: string | null
        }
        Update: {
          ai_answer?: string | null
          created_at?: string
          email?: string
          id?: string
          lang?: string
          message?: string
          name?: string
          status?: string
          ticket?: string
          topic?: string
          user_id?: string | null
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
        ComputedFields: never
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
        ComputedFields: never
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
      acquire_library_generation: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      add_credit: { Args: { _amount: number; _user: string }; Returns: number }
      apply_refund: { Args: { _request: string }; Returns: string }
      book_master: {
        Args: {
          _code: string
          _email: string
          _minutes: number
          _name: string
          _price: number
          _questions: string
          _slot: string
          _user: string
        }
        Returns: Json
      }
      delete_my_natal_data: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      expire_stale_bookings: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_role: { Args: { role: string; user_id: string }; Returns: boolean }
      no_private_birth_fields: { Args: { payload: Json }; Returns: boolean }
      settle_sepay_payment: {
        Args: { _amount: number; _code: string; _payload: Json; _tx: number }
        Returns: string
      }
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
