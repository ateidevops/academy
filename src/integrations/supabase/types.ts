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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      academy_courses: {
        Row: {
          content: Json | null
          hidden: boolean
          id: string
          is_custom: boolean
          original: Json | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: Json | null
          hidden?: boolean
          id: string
          is_custom: boolean
          original?: Json | null
          updated_at?: string
        }
        Update: {
          content?: Json | null
          hidden?: boolean
          id?: string
          is_custom?: boolean
          original?: Json | null
          updated_at?: string
        }
        Relationships: []
      }
      academy_backups: {
        Row: {
          sent_at: string | null
          started_at: string
          week: string
        }
        ComputedFields: never
        Insert: {
          sent_at?: string | null
          started_at?: string
          week: string
        }
        Update: {
          sent_at?: string | null
          started_at?: string
          week?: string
        }
        Relationships: []
      }
      admin_activity: {
        Row: {
          action: string
          actor_email: string
          actor_id: string | null
          created_at: string
          detail: string | null
          id: number
          subject: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email: string
          actor_id?: string | null
          created_at?: string
          detail?: string | null
          id?: never
          subject: string
        }
        Update: {
          action?: string
          actor_email?: string
          actor_id?: string | null
          created_at?: string
          detail?: string | null
          id?: never
          subject?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          code: string
          id: string
          catalog_id: string
          issued_at: string
          kind: string
          recipient_name: string
          revoked_at: string | null
          summary: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id?: string
          catalog_id: string
          issued_at?: string
          kind: string
          recipient_name: string
          revoked_at?: string | null
          summary: string
          title: string
          user_id: string
        }
        Update: {
          code?: string
          id?: string
          catalog_id?: string
          issued_at?: string
          kind?: string
          recipient_name?: string
          revoked_at?: string | null
          summary?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      entry_applications: {
        Row: {
          applicant_name: string
          approved_at: string | null
          items: NonNullable<Json>
          linkedin_url: string
          note: string | null
          reviewed_at: string | null
          status: string
          submitted_at: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          applicant_name: string
          approved_at?: string | null
          items: NonNullable<Json>
          linkedin_url: string
          note?: string | null
          reviewed_at?: string | null
          status: string
          submitted_at?: string
          user_id: string
          version?: number
        }
        Update: {
          applicant_name?: string
          approved_at?: string | null
          items?: NonNullable<Json>
          linkedin_url?: string
          note?: string | null
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      entry_catalog: {
        Row: {
          categories: string[]
          core: boolean
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          categories: string[]
          core: boolean
          id: string
          name: string
        }
        Update: {
          categories?: string[]
          core?: boolean
          id?: string
          name?: string
        }
        Relationships: []
      }
      entry_invitations: {
        Row: {
          invited_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          invited_at?: string
          user_id: string
        }
        Update: {
          invited_at?: string
          user_id?: string
        }
        Relationships: []
      }
      entry_stages: {
        Row: {
          changed_at: string
          emailed_version: number | null
          note: string | null
          offer_type: string | null
          stage: string
          user_id: string
          version: number
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          emailed_version?: number | null
          note?: string | null
          offer_type?: string | null
          stage?: string
          user_id: string
          version?: number
        }
        Update: {
          changed_at?: string
          emailed_version?: number | null
          note?: string | null
          offer_type?: string | null
          stage?: string
          user_id?: string
          version?: number
        }
        Relationships: []
      }
      project_reviews: {
        Row: {
          emailed_version: number | null
          feedback: string | null
          link: string
          notes: string
          reviewed_at: string | null
          status: string
          submitted_at: string
          user_id: string
          version: number
          week: number
        }
        ComputedFields: never
        Insert: {
          emailed_version?: number | null
          feedback?: string | null
          link: string
          notes?: string
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
          user_id: string
          version?: number
          week: number
        }
        Update: {
          emailed_version?: number | null
          feedback?: string | null
          link?: string
          notes?: string
          reviewed_at?: string | null
          status?: string
          submitted_at?: string
          user_id?: string
          version?: number
          week?: number
        }
        Relationships: []
      }
      learner_certifications: {
        Row: {
          certification_id: string
          earned_on: string
          proof_url: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          certification_id: string
          earned_on: string
          proof_url: string
          updated_at?: string
          user_id: string
        }
        Update: {
          certification_id?: string
          earned_on?: string
          proof_url?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          id: string
          path: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path?: string
        }
        Update: {
          created_at?: string
          id?: string
          path?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      learner_emails: {
        Row: {
          confirm_reminded_at: string | null
          reminded_week: string | null
          stop_token: string
          user_id: string
          weekly_reminder: boolean
          welcomed_at: string | null
        }
        ComputedFields: never
        Insert: {
          reminded_week?: string | null
          stop_token?: string
          user_id: string
          weekly_reminder?: boolean
          welcomed_at?: string | null
        }
        Update: {
          reminded_week?: string | null
          stop_token?: string
          user_id?: string
          weekly_reminder?: boolean
          welcomed_at?: string | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          projects: number[]
          shared: boolean
          slug: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          projects?: number[]
          shared?: boolean
          slug: string
          user_id: string
        }
        Update: {
          projects?: number[]
          shared?: boolean
          slug?: string
          user_id?: string
        }
        Relationships: []
      }
      user_state: {
        Row: {
          key: string
          updated_at: string
          user_id: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          user_id: string
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          user_id?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_backup: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_list_people: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_rename_certificate: {
        Args: { _code: string; _name: string }
        Returns: undefined
      }
      admin_reset_course: {
        Args: { _id: string }
        Returns: undefined
      }
      admin_review_entry: {
        Args: { _approve: boolean; _note?: string; _user_id: string; _version: number }
        Returns: undefined
      }
      admin_save_course: {
        Args: { _content: Json; _id: string }
        Returns: undefined
      }
      admin_set_certificate_withdrawn: {
        Args: { _code: string; _withdrawn: boolean }
        Returns: undefined
      }
      admin_set_course_hidden: {
        Args: { _hidden: boolean; _id: string }
        Returns: undefined
      }
      admin_set_entry_invitation: {
        Args: { _invited: boolean; _user_id: string }
        Returns: undefined
      }
      admin_set_entry_stage: {
        Args: { _note?: string; _offer_type?: string; _stage: string; _user_id: string; _version: number }
        Returns: undefined
      }
      admin_set_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"]; _user_id: string }
        Returns: undefined
      }
      admin_set_suspended: {
        Args: { _suspended: boolean; _user_id: string }
        Returns: undefined
      }
      admin_project_review_email: {
        Args: { _user_id: string; _week: number }
        Returns: Json
      }
      admin_project_review_emailed: {
        Args: { _user_id: string; _version: number; _week: number }
        Returns: undefined
      }
      admin_review_project: {
        Args: { _approve: boolean; _feedback?: string; _user_id: string; _version: number; _week: number }
        Returns: undefined
      }
      submit_project: {
        Args: { _link: string; _notes?: string; _week: number }
        Returns: undefined
      }
      claim_certificate: {
        Args: { _catalog_id: string; _name: string }
        Returns: Database["public"]["Tables"]["certificates"]["Row"]
      }
      public_profile: {
        Args: { _slug: string }
        Returns: Json
      }
      save_public_profile: {
        Args: { _projects: number[]; _shared: boolean; _slug: string }
        Returns: undefined
      }
      set_weekly_reminder: {
        Args: { _on: boolean }
        Returns: undefined
      }
      remove_my_certification: {
        Args: { _certification_id: string }
        Returns: undefined
      }
      save_my_certification: {
        Args: { _certification_id: string; _earned_on: string; _proof_url: string }
        Returns: undefined
      }
      submit_entry_application: {
        Args: { _linkedin_url: string; _name: string }
        Returns: undefined
      }
      verify_certificate: {
        Args: { _code: string }
        Returns: {
          code: string
          is_owner: boolean
          issued_at: string
          kind: string
          recipient_name: string
          revoked: boolean
          summary: string
          title: string
        }[]
      }
      has_role: {
        Args: { _role: Database["public"]["Enums"]["app_role"]; _user_id: string }
        Returns: boolean
      }
      get_trial_funnel: {
        Args: Record<PropertyKey, never>
        Returns: { step: string; people: number }[]
      }
      record_trial_step: {
        Args: { _step: string; _visit: string }
        Returns: undefined
      }
      get_conversion_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          signups_30d: number
          signups_7d: number
          total_signups: number
          total_views: number
          views_30d: number
          views_7d: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "student" | "super_admin"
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
    Enums: {
      app_role: ["admin", "student", "super_admin"],
    },
  },
} as const
