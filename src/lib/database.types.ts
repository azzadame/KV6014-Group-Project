export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never;
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      graphql: {
        Args: { extensions?: Json; operationName?: string; query?: string; variables?: Json };
        Returns: Json;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
  public: {
    Tables: {
      application_notes: {
        Row: {
          application_id: string;
          author_id: string | null;
          content: string;
          created_at: string;
          id: string;
        };
        ComputedFields: never;
        Insert: {
          application_id: string;
          author_id?: string | null;
          content: string;
          created_at?: string;
          id?: string;
        };
        Update: {
          application_id?: string;
          author_id?: string | null;
          content?: string;
          created_at?: string;
          id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "application_notes_application_id_fkey";
            columns: ["application_id"];
            isOneToOne: false;
            referencedRelation: "applications";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "application_notes_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "researchers";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      applications: {
        Row: {
          answers: NonNullable<Json>;
          id: string;
          opportunity_id: string;
          status: Database["public"]["Enums"]["application_status"];
          submitted_at: string;
          updated_at: string;
          volunteer_id: string;
        };
        ComputedFields: never;
        Insert: {
          answers?: NonNullable<Json>;
          id?: string;
          opportunity_id: string;
          status?: Database["public"]["Enums"]["application_status"];
          submitted_at?: string;
          updated_at?: string;
          volunteer_id?: string;
        };
        Update: {
          answers?: NonNullable<Json>;
          id?: string;
          opportunity_id?: string;
          status?: Database["public"]["Enums"]["application_status"];
          submitted_at?: string;
          updated_at?: string;
          volunteer_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "applications_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "applications_volunteer_id_fkey";
            columns: ["volunteer_id"];
            isOneToOne: false;
            referencedRelation: "volunteers";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      institution_members: {
        Row: {
          created_at: string;
          institution_id: string;
          researcher_id: string;
          role: Database["public"]["Enums"]["institution_role"];
          status: Database["public"]["Enums"]["membership_status"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          institution_id: string;
          researcher_id: string;
          role?: Database["public"]["Enums"]["institution_role"];
          status?: Database["public"]["Enums"]["membership_status"];
        };
        Update: {
          created_at?: string;
          institution_id?: string;
          researcher_id?: string;
          role?: Database["public"]["Enums"]["institution_role"];
          status?: Database["public"]["Enums"]["membership_status"];
        };
        Relationships: [
          {
            foreignKeyName: "institution_members_institution_id_fkey";
            columns: ["institution_id"];
            isOneToOne: false;
            referencedRelation: "institutions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "institution_members_researcher_id_fkey";
            columns: ["researcher_id"];
            isOneToOne: false;
            referencedRelation: "researchers";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      institutions: {
        Row: {
          created_at: string;
          email_domain: string;
          id: string;
          name: string;
          slug: string;
          verified_at: string | null;
          website_url: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email_domain: string;
          id?: string;
          name: string;
          slug: string;
          verified_at?: string | null;
          website_url?: string | null;
        };
        Update: {
          created_at?: string;
          email_domain?: string;
          id?: string;
          name?: string;
          slug?: string;
          verified_at?: string | null;
          website_url?: string | null;
        };
        Relationships: [];
      };
      opportunities: {
        Row: {
          application_deadline: string | null;
          compensation_amount: number | null;
          compensation_currency: string | null;
          compensation_details: string | null;
          created_at: string;
          created_by: string | null;
          description: string | null;
          duration: string | null;
          eligibility_criteria: string | null;
          end_date: string | null;
          id: string;
          institution_id: string | null;
          location: string | null;
          location_type: Database["public"]["Enums"]["location_type"];
          maximum_age: number | null;
          minimum_age: number | null;
          start_date: string | null;
          status: Database["public"]["Enums"]["opportunity_status"];
          summary: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          application_deadline?: string | null;
          compensation_amount?: number | null;
          compensation_currency?: string | null;
          compensation_details?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          duration?: string | null;
          eligibility_criteria?: string | null;
          end_date?: string | null;
          id?: string;
          institution_id?: string | null;
          location?: string | null;
          location_type: Database["public"]["Enums"]["location_type"];
          maximum_age?: number | null;
          minimum_age?: number | null;
          start_date?: string | null;
          status?: Database["public"]["Enums"]["opportunity_status"];
          summary: string;
          title: string;
          updated_at?: string;
        };
        Update: {
          application_deadline?: string | null;
          compensation_amount?: number | null;
          compensation_currency?: string | null;
          compensation_details?: string | null;
          created_at?: string;
          created_by?: string | null;
          description?: string | null;
          duration?: string | null;
          eligibility_criteria?: string | null;
          end_date?: string | null;
          id?: string;
          institution_id?: string | null;
          location?: string | null;
          location_type?: Database["public"]["Enums"]["location_type"];
          maximum_age?: number | null;
          minimum_age?: number | null;
          start_date?: string | null;
          status?: Database["public"]["Enums"]["opportunity_status"];
          summary?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "opportunities_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "opportunities_institution_id_fkey";
            columns: ["institution_id"];
            isOneToOne: false;
            referencedRelation: "institutions";
            referencedColumns: ["id"];
          },
        ];
      };
      opportunity_teams: {
        Row: {
          created_at: string;
          opportunity_id: string;
          researcher_id: string;
          role: Database["public"]["Enums"]["team_role"];
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          opportunity_id: string;
          researcher_id: string;
          role?: Database["public"]["Enums"]["team_role"];
        };
        Update: {
          created_at?: string;
          opportunity_id?: string;
          researcher_id?: string;
          role?: Database["public"]["Enums"]["team_role"];
        };
        Relationships: [
          {
            foreignKeyName: "opportunity_teams_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "opportunity_teams_researcher_id_fkey";
            columns: ["researcher_id"];
            isOneToOne: false;
            referencedRelation: "researchers";
            referencedColumns: ["profile_id"];
          },
        ];
      };
      profiles: {
        Row: {
          bio: string | null;
          created_at: string;
          first_name: string;
          id: string;
          last_name: string;
          onboarding_completed: boolean;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          bio?: string | null;
          created_at?: string;
          first_name?: string;
          id: string;
          last_name?: string;
          onboarding_completed?: boolean;
          updated_at?: string;
        };
        Update: {
          bio?: string | null;
          created_at?: string;
          first_name?: string;
          id?: string;
          last_name?: string;
          onboarding_completed?: boolean;
          updated_at?: string;
        };
        Relationships: [];
      };
      researchers: {
        Row: {
          bio: string | null;
          created_at: string;
          department: string | null;
          job_title: string | null;
          orcid: string | null;
          profile_id: string;
        };
        ComputedFields: never;
        Insert: {
          bio?: string | null;
          created_at?: string;
          department?: string | null;
          job_title?: string | null;
          orcid?: string | null;
          profile_id: string;
        };
        Update: {
          bio?: string | null;
          created_at?: string;
          department?: string | null;
          job_title?: string | null;
          orcid?: string | null;
          profile_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "researchers_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      screening_questions: {
        Row: {
          id: string;
          opportunity_id: string;
          options: Json | null;
          position: number;
          prompt: string;
          type: Database["public"]["Enums"]["question_type"];
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          opportunity_id: string;
          options?: Json | null;
          position?: number;
          prompt: string;
          type: Database["public"]["Enums"]["question_type"];
        };
        Update: {
          id?: string;
          opportunity_id?: string;
          options?: Json | null;
          position?: number;
          prompt?: string;
          type?: Database["public"]["Enums"]["question_type"];
        };
        Relationships: [
          {
            foreignKeyName: "screening_questions_opportunity_id_fkey";
            columns: ["opportunity_id"];
            isOneToOne: false;
            referencedRelation: "opportunities";
            referencedColumns: ["id"];
          },
        ];
      };
      volunteers: {
        Row: {
          created_at: string;
          date_of_birth: string | null;
          phone_number: string | null;
          profile_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          date_of_birth?: string | null;
          phone_number?: string | null;
          profile_id: string;
        };
        Update: {
          created_at?: string;
          date_of_birth?: string | null;
          phone_number?: string | null;
          profile_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "volunteers_profile_id_fkey";
            columns: ["profile_id"];
            isOneToOne: true;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      application_status:
        | "submitted"
        | "in_review"
        | "shortlisted"
        | "accepted"
        | "rejected"
        | "withdrawn"
        | "completed";
      institution_role: "admin" | "member";
      location_type: "in_person" | "remote" | "hybrid";
      membership_status: "pending" | "active";
      opportunity_status: "draft" | "open" | "closed" | "archived";
      question_type:
        | "short_text"
        | "long_text"
        | "single_choice"
        | "multi_choice"
        | "yes_no"
        | "number";
      team_role: "lead" | "member";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      application_status: [
        "submitted",
        "in_review",
        "shortlisted",
        "accepted",
        "rejected",
        "withdrawn",
        "completed",
      ],
      institution_role: ["admin", "member"],
      location_type: ["in_person", "remote", "hybrid"],
      membership_status: ["pending", "active"],
      opportunity_status: ["draft", "open", "closed", "archived"],
      question_type: [
        "short_text",
        "long_text",
        "single_choice",
        "multi_choice",
        "yes_no",
        "number",
      ],
      team_role: ["lead", "member"],
    },
  },
} as const;
