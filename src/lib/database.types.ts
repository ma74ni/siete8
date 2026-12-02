export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      category: {
        Row: {
          created_at: string;
          description: string | null;
          id: string;
          name: string;
          slug: string;
          sort_order: number;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name: string;
          slug: string;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          id?: string;
          name?: string;
          slug?: string;
          sort_order?: number;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [];
      };
      chat_message: {
        Row: {
          content: string;
          created_at: string;
          id: string;
          role: string;
          session_id: string;
        };
        ComputedFields: never;
        Insert: {
          content: string;
          created_at?: string;
          id?: string;
          role: string;
          session_id: string;
        };
        Update: {
          content?: string;
          created_at?: string;
          id?: string;
          role?: string;
          session_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_message_session_id_fkey";
            columns: ["session_id"];
            isOneToOne: false;
            referencedRelation: "chat_session";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_session: {
        Row: {
          consent_at: string;
          cost_usd: number;
          created_at: string;
          id: string;
          input_tokens: number;
          ip_hash: string;
          lead_id: string | null;
          message_count: number;
          output_tokens: number;
          updated_at: string;
          utm: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          consent_at: string;
          cost_usd?: number;
          created_at?: string;
          id?: string;
          input_tokens?: number;
          ip_hash: string;
          lead_id?: string | null;
          message_count?: number;
          output_tokens?: number;
          updated_at?: string;
          utm?: NonNullable<Json>;
        };
        Update: {
          consent_at?: string;
          cost_usd?: number;
          created_at?: string;
          id?: string;
          input_tokens?: number;
          ip_hash?: string;
          lead_id?: string | null;
          message_count?: number;
          output_tokens?: number;
          updated_at?: string;
          utm?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "chat_session_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "lead";
            referencedColumns: ["id"];
          },
        ];
      };
      client: {
        Row: {
          created_at: string;
          email: string | null;
          id: string;
          kind: Database["public"]["Enums"]["client_kind"];
          lead_id: string | null;
          name: string;
          notes: string | null;
          phone: string | null;
          tax_id: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["client_kind"];
          lead_id?: string | null;
          name: string;
          notes?: string | null;
          phone?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          email?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["client_kind"];
          lead_id?: string | null;
          name?: string;
          notes?: string | null;
          phone?: string | null;
          tax_id?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: true;
            referencedRelation: "lead";
            referencedColumns: ["id"];
          },
        ];
      };
      client_payment: {
        Row: {
          amount: number;
          created_at: string;
          id: string;
          method: Database["public"]["Enums"]["payment_method"];
          notes: string | null;
          paid_on: string;
          period_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at?: string;
          id?: string;
          method?: Database["public"]["Enums"]["payment_method"];
          notes?: string | null;
          paid_on?: string;
          period_id: string;
          updated_at?: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          id?: string;
          method?: Database["public"]["Enums"]["payment_method"];
          notes?: string | null;
          paid_on?: string;
          period_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_payment_period_id_fkey";
            columns: ["period_id"];
            isOneToOne: false;
            referencedRelation: "client_service_current";
            referencedColumns: ["period_id"];
          },
          {
            foreignKeyName: "client_payment_period_id_fkey";
            columns: ["period_id"];
            isOneToOne: false;
            referencedRelation: "client_service_period";
            referencedColumns: ["id"];
          },
        ];
      };
      client_service: {
        Row: {
          auto_bill: boolean;
          cancelled_at: string | null;
          client_id: string;
          created_at: string;
          detail: string | null;
          id: string;
          notes: string | null;
          plan_id: string | null;
          renews_every_unit:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value: number | null;
          service_id: string;
          status: Database["public"]["Enums"]["client_service_status"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          auto_bill?: boolean;
          cancelled_at?: string | null;
          client_id: string;
          created_at?: string;
          detail?: string | null;
          id?: string;
          notes?: string | null;
          plan_id?: string | null;
          renews_every_unit?:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value?: number | null;
          service_id: string;
          status?: Database["public"]["Enums"]["client_service_status"];
          updated_at?: string;
        };
        Update: {
          auto_bill?: boolean;
          cancelled_at?: string | null;
          client_id?: string;
          created_at?: string;
          detail?: string | null;
          id?: string;
          notes?: string | null;
          plan_id?: string | null;
          renews_every_unit?:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value?: number | null;
          service_id?: string;
          status?: Database["public"]["Enums"]["client_service_status"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "client_service_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "client";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_service_plan_of_service";
            columns: ["plan_id", "service_id"];
            isOneToOne: false;
            referencedRelation: "plan";
            referencedColumns: ["id", "service_id"];
          },
          {
            foreignKeyName: "client_service_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      client_service_period: {
        Row: {
          client_service_id: string;
          cost_without_vat: number;
          created_at: string;
          ends_on: string | null;
          id: string;
          notes: string | null;
          price_without_vat: number;
          sold_on: string;
          starts_on: string;
          updated_at: string;
          vat_rate: number;
          write_off_reason: string | null;
          written_off_on: string | null;
        };
        ComputedFields: never;
        Insert: {
          client_service_id: string;
          cost_without_vat?: number;
          created_at?: string;
          ends_on?: string | null;
          id?: string;
          notes?: string | null;
          price_without_vat: number;
          sold_on?: string;
          starts_on: string;
          updated_at?: string;
          vat_rate: number;
          write_off_reason?: string | null;
          written_off_on?: string | null;
        };
        Update: {
          client_service_id?: string;
          cost_without_vat?: number;
          created_at?: string;
          ends_on?: string | null;
          id?: string;
          notes?: string | null;
          price_without_vat?: number;
          sold_on?: string;
          starts_on?: string;
          updated_at?: string;
          vat_rate?: number;
          write_off_reason?: string | null;
          written_off_on?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "client_service_period_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_service_period_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service_current";
            referencedColumns: ["id"];
          },
        ];
      };
      lead: {
        Row: {
          consent_at: string;
          created_at: string;
          email: string | null;
          id: string;
          lost_reason: string | null;
          message: string | null;
          name: string | null;
          notes: string | null;
          phone: string | null;
          plan_id: string | null;
          service_id: string | null;
          source: Database["public"]["Enums"]["lead_source"];
          status: Database["public"]["Enums"]["lead_status"];
          updated_at: string;
          utm: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          consent_at: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          lost_reason?: string | null;
          message?: string | null;
          name?: string | null;
          notes?: string | null;
          phone?: string | null;
          plan_id?: string | null;
          service_id?: string | null;
          source: Database["public"]["Enums"]["lead_source"];
          status?: Database["public"]["Enums"]["lead_status"];
          updated_at?: string;
          utm?: NonNullable<Json>;
        };
        Update: {
          consent_at?: string;
          created_at?: string;
          email?: string | null;
          id?: string;
          lost_reason?: string | null;
          message?: string | null;
          name?: string | null;
          notes?: string | null;
          phone?: string | null;
          plan_id?: string | null;
          service_id?: string | null;
          source?: Database["public"]["Enums"]["lead_source"];
          status?: Database["public"]["Enums"]["lead_status"];
          updated_at?: string;
          utm?: NonNullable<Json>;
        };
        Relationships: [
          {
            foreignKeyName: "lead_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "plan";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lead_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      lead_status_event: {
        Row: {
          changed_by: string | null;
          created_at: string;
          id: string;
          lead_id: string;
          status: Database["public"]["Enums"]["lead_status"];
        };
        ComputedFields: never;
        Insert: {
          changed_by?: string | null;
          created_at?: string;
          id?: string;
          lead_id: string;
          status: Database["public"]["Enums"]["lead_status"];
        };
        Update: {
          changed_by?: string | null;
          created_at?: string;
          id?: string;
          lead_id?: string;
          status?: Database["public"]["Enums"]["lead_status"];
        };
        Relationships: [
          {
            foreignKeyName: "lead_status_event_changed_by_fkey";
            columns: ["changed_by"];
            isOneToOne: false;
            referencedRelation: "profile";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "lead_status_event_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "lead";
            referencedColumns: ["id"];
          },
        ];
      };
      license_assignment: {
        Row: {
          client_service_id: string | null;
          created_at: string;
          email: string | null;
          id: string;
          notes: string | null;
          purchase_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          client_service_id?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          notes?: string | null;
          purchase_id: string;
          updated_at?: string;
        };
        Update: {
          client_service_id?: string | null;
          created_at?: string;
          email?: string | null;
          id?: string;
          notes?: string | null;
          purchase_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "license_assignment_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "license_assignment_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service_current";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "license_assignment_purchase_id_fkey";
            columns: ["purchase_id"];
            isOneToOne: false;
            referencedRelation: "purchase";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "license_assignment_purchase_id_fkey";
            columns: ["purchase_id"];
            isOneToOne: false;
            referencedRelation: "purchase_current";
            referencedColumns: ["id"];
          },
        ];
      };
      link_button: {
        Row: {
          created_at: string;
          highlight: boolean;
          id: string;
          kind: Database["public"]["Enums"]["link_kind"];
          label: string;
          sort_order: number;
          updated_at: string;
          url: string | null;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          highlight?: boolean;
          id?: string;
          kind?: Database["public"]["Enums"]["link_kind"];
          label: string;
          sort_order?: number;
          updated_at?: string;
          url?: string | null;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          highlight?: boolean;
          id?: string;
          kind?: Database["public"]["Enums"]["link_kind"];
          label?: string;
          sort_order?: number;
          updated_at?: string;
          url?: string | null;
          visible?: boolean;
        };
        Relationships: [];
      };
      plan: {
        Row: {
          created_at: string;
          detail: string | null;
          duration_unit: Database["public"]["Enums"]["duration_unit"] | null;
          duration_value: number | null;
          holder_type: Database["public"]["Enums"]["holder_type"];
          id: string;
          name: string;
          price_without_vat: number;
          recommended: boolean;
          service_id: string;
          sort_order: number;
          updated_at: string;
          vat_rate: number;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          detail?: string | null;
          duration_unit?: Database["public"]["Enums"]["duration_unit"] | null;
          duration_value?: number | null;
          holder_type?: Database["public"]["Enums"]["holder_type"];
          id?: string;
          name: string;
          price_without_vat: number;
          recommended?: boolean;
          service_id: string;
          sort_order?: number;
          updated_at?: string;
          vat_rate: number;
          visible?: boolean;
        };
        Update: {
          created_at?: string;
          detail?: string | null;
          duration_unit?: Database["public"]["Enums"]["duration_unit"] | null;
          duration_value?: number | null;
          holder_type?: Database["public"]["Enums"]["holder_type"];
          id?: string;
          name?: string;
          price_without_vat?: number;
          recommended?: boolean;
          service_id?: string;
          sort_order?: number;
          updated_at?: string;
          vat_rate?: number;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "plan_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      plan_cost: {
        Row: {
          cost_without_vat: number;
          created_at: string;
          plan_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          cost_without_vat: number;
          created_at?: string;
          plan_id: string;
          updated_at?: string;
        };
        Update: {
          cost_without_vat?: number;
          created_at?: string;
          plan_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "plan_cost_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: true;
            referencedRelation: "plan";
            referencedColumns: ["id"];
          },
        ];
      };
      post: {
        Row: {
          author_id: string | null;
          author_name: string | null;
          body_md: string | null;
          cover_url: string | null;
          created_at: string;
          excerpt: string | null;
          id: string;
          published_at: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          social_sent_at: string | null;
          status: Database["public"]["Enums"]["post_status"];
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          author_name?: string | null;
          body_md?: string | null;
          cover_url?: string | null;
          created_at?: string;
          excerpt?: string | null;
          id?: string;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          social_sent_at?: string | null;
          status?: Database["public"]["Enums"]["post_status"];
          title: string;
          updated_at?: string;
        };
        Update: {
          author_id?: string | null;
          author_name?: string | null;
          body_md?: string | null;
          cover_url?: string | null;
          created_at?: string;
          excerpt?: string | null;
          id?: string;
          published_at?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          social_sent_at?: string | null;
          status?: Database["public"]["Enums"]["post_status"];
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_author_id_fkey";
            columns: ["author_id"];
            isOneToOne: false;
            referencedRelation: "profile";
            referencedColumns: ["id"];
          },
        ];
      };
      post_service: {
        Row: {
          post_id: string;
          service_id: string;
        };
        ComputedFields: never;
        Insert: {
          post_id: string;
          service_id: string;
        };
        Update: {
          post_id?: string;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "post_service_post_id_fkey";
            columns: ["post_id"];
            isOneToOne: false;
            referencedRelation: "post";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "post_service_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      profile: {
        Row: {
          created_at: string;
          id: string;
          name: string | null;
          role: Database["public"]["Enums"]["app_role"] | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id: string;
          name?: string | null;
          role?: Database["public"]["Enums"]["app_role"] | null;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string | null;
          role?: Database["public"]["Enums"]["app_role"] | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      proforma: {
        Row: {
          created_at: string;
          id: string;
          lead_id: string;
          plan_id: string | null;
          price_without_vat: number;
          sent_on: string;
          service_id: string;
          status: Database["public"]["Enums"]["proforma_status"];
          updated_at: string;
          vat_rate: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          lead_id: string;
          plan_id?: string | null;
          price_without_vat: number;
          sent_on: string;
          service_id: string;
          status?: Database["public"]["Enums"]["proforma_status"];
          updated_at?: string;
          vat_rate: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          lead_id?: string;
          plan_id?: string | null;
          price_without_vat?: number;
          sent_on?: string;
          service_id?: string;
          status?: Database["public"]["Enums"]["proforma_status"];
          updated_at?: string;
          vat_rate?: number;
        };
        Relationships: [
          {
            foreignKeyName: "proforma_lead_id_fkey";
            columns: ["lead_id"];
            isOneToOne: false;
            referencedRelation: "lead";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "proforma_plan_of_service";
            columns: ["plan_id", "service_id"];
            isOneToOne: false;
            referencedRelation: "plan";
            referencedColumns: ["id", "service_id"];
          },
          {
            foreignKeyName: "proforma_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      project: {
        Row: {
          challenge_md: string | null;
          client_name: string | null;
          cover_url: string | null;
          created_at: string;
          featured: boolean;
          id: string;
          link_checked_at: string | null;
          link_ok: boolean | null;
          live_url: string | null;
          published: boolean;
          results_md: string | null;
          sector: string | null;
          show_client_name: boolean;
          slug: string;
          solution_md: string | null;
          sort_order: number;
          status: Database["public"]["Enums"]["project_status"];
          summary: string | null;
          tech_stack: string[];
          title: string;
          updated_at: string;
          year: number | null;
        };
        ComputedFields: never;
        Insert: {
          challenge_md?: string | null;
          client_name?: string | null;
          cover_url?: string | null;
          created_at?: string;
          featured?: boolean;
          id?: string;
          link_checked_at?: string | null;
          link_ok?: boolean | null;
          live_url?: string | null;
          published?: boolean;
          results_md?: string | null;
          sector?: string | null;
          show_client_name?: boolean;
          slug: string;
          solution_md?: string | null;
          sort_order?: number;
          status: Database["public"]["Enums"]["project_status"];
          summary?: string | null;
          tech_stack?: string[];
          title: string;
          updated_at?: string;
          year?: number | null;
        };
        Update: {
          challenge_md?: string | null;
          client_name?: string | null;
          cover_url?: string | null;
          created_at?: string;
          featured?: boolean;
          id?: string;
          link_checked_at?: string | null;
          link_ok?: boolean | null;
          live_url?: string | null;
          published?: boolean;
          results_md?: string | null;
          sector?: string | null;
          show_client_name?: boolean;
          slug?: string;
          solution_md?: string | null;
          sort_order?: number;
          status?: Database["public"]["Enums"]["project_status"];
          summary?: string | null;
          tech_stack?: string[];
          title?: string;
          updated_at?: string;
          year?: number | null;
        };
        Relationships: [];
      };
      project_image: {
        Row: {
          alt: string;
          created_at: string;
          device: Database["public"]["Enums"]["image_device"];
          id: string;
          project_id: string;
          sort_order: number;
          updated_at: string;
          url: string;
        };
        ComputedFields: never;
        Insert: {
          alt: string;
          created_at?: string;
          device?: Database["public"]["Enums"]["image_device"];
          id?: string;
          project_id: string;
          sort_order?: number;
          updated_at?: string;
          url: string;
        };
        Update: {
          alt?: string;
          created_at?: string;
          device?: Database["public"]["Enums"]["image_device"];
          id?: string;
          project_id?: string;
          sort_order?: number;
          updated_at?: string;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_image_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "project";
            referencedColumns: ["id"];
          },
        ];
      };
      project_service: {
        Row: {
          project_id: string;
          service_id: string;
        };
        ComputedFields: never;
        Insert: {
          project_id: string;
          service_id: string;
        };
        Update: {
          project_id?: string;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "project_service_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "project";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "project_service_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      provider: {
        Row: {
          created_at: string;
          id: string;
          name: string;
          notes: string | null;
          updated_at: string;
          website: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          name: string;
          notes?: string | null;
          updated_at?: string;
          website?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          name?: string;
          notes?: string | null;
          updated_at?: string;
          website?: string | null;
        };
        Relationships: [];
      };
      purchase: {
        Row: {
          auto_renew: boolean;
          cancelled_at: string | null;
          client_service_id: string | null;
          concept: string;
          created_at: string;
          id: string;
          notes: string | null;
          provider_id: string;
          quantity: number;
          renews_every_unit:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value: number | null;
          status: Database["public"]["Enums"]["client_service_status"];
          unit_cost: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          auto_renew?: boolean;
          cancelled_at?: string | null;
          client_service_id?: string | null;
          concept: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          provider_id: string;
          quantity?: number;
          renews_every_unit?:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value?: number | null;
          status?: Database["public"]["Enums"]["client_service_status"];
          unit_cost: number;
          updated_at?: string;
        };
        Update: {
          auto_renew?: boolean;
          cancelled_at?: string | null;
          client_service_id?: string | null;
          concept?: string;
          created_at?: string;
          id?: string;
          notes?: string | null;
          provider_id?: string;
          quantity?: number;
          renews_every_unit?:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value?: number | null;
          status?: Database["public"]["Enums"]["client_service_status"];
          unit_cost?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service_current";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "provider";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_payment: {
        Row: {
          amount: number;
          covers_from: string;
          covers_to: string | null;
          created_at: string;
          id: string;
          isd_amount: number;
          notes: string | null;
          paid_on: string;
          purchase_id: string;
          quantity: number;
          updated_at: string;
          vat_amount: number;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          covers_from: string;
          covers_to?: string | null;
          created_at?: string;
          id?: string;
          isd_amount?: number;
          notes?: string | null;
          paid_on?: string;
          purchase_id: string;
          quantity?: number;
          updated_at?: string;
          vat_amount?: number;
        };
        Update: {
          amount?: number;
          covers_from?: string;
          covers_to?: string | null;
          created_at?: string;
          id?: string;
          isd_amount?: number;
          notes?: string | null;
          paid_on?: string;
          purchase_id?: string;
          quantity?: number;
          updated_at?: string;
          vat_amount?: number;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_payment_purchase_id_fkey";
            columns: ["purchase_id"];
            isOneToOne: false;
            referencedRelation: "purchase";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_payment_purchase_id_fkey";
            columns: ["purchase_id"];
            isOneToOne: false;
            referencedRelation: "purchase_current";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_service: {
        Row: {
          purchase_id: string;
          service_id: string;
        };
        ComputedFields: never;
        Insert: {
          purchase_id: string;
          service_id: string;
        };
        Update: {
          purchase_id?: string;
          service_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "purchase_service_purchase_id_fkey";
            columns: ["purchase_id"];
            isOneToOne: false;
            referencedRelation: "purchase";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_service_purchase_id_fkey";
            columns: ["purchase_id"];
            isOneToOne: false;
            referencedRelation: "purchase_current";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_service_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      requirement: {
        Row: {
          created_at: string;
          id: string;
          plan_id: string;
          required: boolean;
          sort_order: number;
          text: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          plan_id: string;
          required?: boolean;
          sort_order?: number;
          text: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          plan_id?: string;
          required?: boolean;
          sort_order?: number;
          text?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "requirement_plan_id_fkey";
            columns: ["plan_id"];
            isOneToOne: false;
            referencedRelation: "plan";
            referencedColumns: ["id"];
          },
        ];
      };
      service: {
        Row: {
          body_md: string | null;
          category_id: string;
          closing_title: string | null;
          created_at: string;
          cross_sell_cta: string | null;
          cross_sell_text: string | null;
          external_app_url: string | null;
          featured: boolean;
          icon: string | null;
          id: string;
          kind: Database["public"]["Enums"]["service_kind"];
          name: string;
          price_note: string | null;
          related_service_id: string | null;
          requirements_intro: string | null;
          seo_description: string | null;
          seo_title: string | null;
          slug: string;
          sort_order: number;
          summary: string | null;
          timeline: string | null;
          updated_at: string;
          visible: boolean;
        };
        ComputedFields: never;
        Insert: {
          body_md?: string | null;
          category_id: string;
          closing_title?: string | null;
          created_at?: string;
          cross_sell_cta?: string | null;
          cross_sell_text?: string | null;
          external_app_url?: string | null;
          featured?: boolean;
          icon?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["service_kind"];
          name: string;
          price_note?: string | null;
          related_service_id?: string | null;
          requirements_intro?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug: string;
          sort_order?: number;
          summary?: string | null;
          timeline?: string | null;
          updated_at?: string;
          visible?: boolean;
        };
        Update: {
          body_md?: string | null;
          category_id?: string;
          closing_title?: string | null;
          created_at?: string;
          cross_sell_cta?: string | null;
          cross_sell_text?: string | null;
          external_app_url?: string | null;
          featured?: boolean;
          icon?: string | null;
          id?: string;
          kind?: Database["public"]["Enums"]["service_kind"];
          name?: string;
          price_note?: string | null;
          related_service_id?: string | null;
          requirements_intro?: string | null;
          seo_description?: string | null;
          seo_title?: string | null;
          slug?: string;
          sort_order?: number;
          summary?: string | null;
          timeline?: string | null;
          updated_at?: string;
          visible?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "service_category_id_fkey";
            columns: ["category_id"];
            isOneToOne: false;
            referencedRelation: "category";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "service_related_service_id_fkey";
            columns: ["related_service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      service_faq: {
        Row: {
          answer: string;
          created_at: string;
          id: string;
          question: string;
          service_id: string;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          answer: string;
          created_at?: string;
          id?: string;
          question: string;
          service_id: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          answer?: string;
          created_at?: string;
          id?: string;
          question?: string;
          service_id?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "service_faq_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      service_holder_note: {
        Row: {
          body: string;
          created_at: string;
          holder_type: Database["public"]["Enums"]["holder_type"];
          id: string;
          service_id: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          holder_type: Database["public"]["Enums"]["holder_type"];
          id?: string;
          service_id: string;
          updated_at?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          holder_type?: Database["public"]["Enums"]["holder_type"];
          id?: string;
          service_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "service_holder_note_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      service_step: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          service_id: string;
          sort_order: number;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          service_id: string;
          sort_order?: number;
          updated_at?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          service_id?: string;
          sort_order?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "service_step_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      site_settings: {
        Row: {
          is_public: boolean;
          key: string;
          updated_at: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          is_public?: boolean;
          key: string;
          updated_at?: string;
          value: NonNullable<Json>;
        };
        Update: {
          is_public?: boolean;
          key?: string;
          updated_at?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
    };
    Views: {
      client_service_current: {
        Row: {
          cancelled_at: string | null;
          client_id: string;
          cost_without_vat: number | null;
          detail: string | null;
          expires_on: string | null;
          id: string;
          period_id: string | null;
          plan_id: string | null;
          price_without_vat: number | null;
          renews_every_unit:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value: number | null;
          service_id: string;
          sold_on: string | null;
          starts_on: string | null;
          status: Database["public"]["Enums"]["client_service_status"];
          vat_rate: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "client_service_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "client";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "client_service_plan_of_service";
            columns: ["plan_id", "service_id"];
            isOneToOne: false;
            referencedRelation: "plan";
            referencedColumns: ["id", "service_id"];
          },
          {
            foreignKeyName: "client_service_service_id_fkey";
            columns: ["service_id"];
            isOneToOne: false;
            referencedRelation: "service";
            referencedColumns: ["id"];
          },
        ];
      };
      purchase_current: {
        Row: {
          amount: number | null;
          auto_renew: boolean;
          cancelled_at: string | null;
          client_service_id: string | null;
          concept: string;
          covers_from: string | null;
          expires_on: string | null;
          id: string;
          isd_amount: number | null;
          paid_on: string | null;
          payment_id: string | null;
          provider_id: string;
          quantity: number;
          renews_every_unit:
            Database["public"]["Enums"]["duration_unit"] | null;
          renews_every_value: number | null;
          status: Database["public"]["Enums"]["client_service_status"];
          unit_cost: number;
          vat_amount: number | null;
        };
        ComputedFields: never;
        Relationships: [
          {
            foreignKeyName: "purchase_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_client_service_id_fkey";
            columns: ["client_service_id"];
            isOneToOne: false;
            referencedRelation: "client_service_current";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "purchase_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "provider";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      accept_proforma: {
        Args: { client: Json; p_proforma_id: string };
        Returns: string;
      };
      chat_cost_since: { Args: { since: string }; Returns: number };
      create_purchase: { Args: { payload: Json }; Returns: string };
      import_clients: { Args: { payload: Json }; Returns: Json };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      set_vat: { Args: { charges: boolean; rate: number }; Returns: undefined };
    };
    Enums: {
      app_role: "admin";
      client_kind: "person" | "company";
      client_service_status: "active" | "cancelled";
      duration_unit: "day" | "month" | "year";
      holder_type: "natural" | "legal_entity" | "not_applicable";
      image_device: "desktop" | "mobile";
      lead_source: "assistant" | "form" | "whatsapp";
      lead_status: "new" | "contacted" | "proposal_sent" | "won" | "lost";
      link_kind: "url" | "whatsapp" | "latest_post";
      payment_method: "transfer" | "cash" | "card" | "other";
      post_status: "draft" | "published";
      proforma_status: "sent" | "accepted" | "rejected";
      project_status:
        "in_development" | "active" | "internal" | "replaced" | "archived";
      service_kind: "service" | "own_product" | "resale";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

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
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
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
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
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
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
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
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin"],
      client_kind: ["person", "company"],
      client_service_status: ["active", "cancelled"],
      duration_unit: ["day", "month", "year"],
      holder_type: ["natural", "legal_entity", "not_applicable"],
      image_device: ["desktop", "mobile"],
      lead_source: ["assistant", "form", "whatsapp"],
      lead_status: ["new", "contacted", "proposal_sent", "won", "lost"],
      link_kind: ["url", "whatsapp", "latest_post"],
      payment_method: ["transfer", "cash", "card", "other"],
      post_status: ["draft", "published"],
      proforma_status: ["sent", "accepted", "rejected"],
      project_status: [
        "in_development",
        "active",
        "internal",
        "replaced",
        "archived",
      ],
      service_kind: ["service", "own_product", "resale"],
    },
  },
} as const;
