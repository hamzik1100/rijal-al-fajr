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
      announcements: {
        Row: {
          body: Json
          city_id: string | null
          created_at: string
          created_by: string | null
          expires_at: string | null
          group_id: string | null
          id: string
          is_published: boolean
          mosque_id: string | null
          published_at: string | null
          scope: Database["public"]["Enums"]["announcement_scope"]
          title: Json
          updated_at: string
        }
        Insert: {
          body: Json
          city_id?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          group_id?: string | null
          id?: string
          is_published?: boolean
          mosque_id?: string | null
          published_at?: string | null
          scope: Database["public"]["Enums"]["announcement_scope"]
          title: Json
          updated_at?: string
        }
        Update: {
          body?: Json
          city_id?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          group_id?: string | null
          id?: string
          is_published?: boolean
          mosque_id?: string | null
          published_at?: string | null
          scope?: Database["public"]["Enums"]["announcement_scope"]
          title?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "community_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "announcements_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          city_id: string | null
          created_at: string
          diff: Json | null
          id: number
          record_id: string | null
          table_name: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          city_id?: string | null
          created_at?: string
          diff?: Json | null
          id?: never
          record_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          city_id?: string | null
          created_at?: string
          diff?: Json | null
          id?: never
          record_id?: string | null
          table_name?: string
        }
        Relationships: []
      }
      cities: {
        Row: {
          boundary: unknown
          boundary_status: Database["public"]["Enums"]["boundary_status"]
          center: unknown
          country_id: string
          created_at: string
          id: string
          is_active: boolean
          name: Json
          slug: string
          updated_at: string
        }
        Insert: {
          boundary?: unknown
          boundary_status?: Database["public"]["Enums"]["boundary_status"]
          center?: unknown
          country_id: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: Json
          slug: string
          updated_at?: string
        }
        Update: {
          boundary?: unknown
          boundary_status?: Database["public"]["Enums"]["boundary_status"]
          center?: unknown
          country_id?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: Json
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cities_country_id_fkey"
            columns: ["country_id"]
            isOneToOne: false
            referencedRelation: "countries"
            referencedColumns: ["id"]
          },
        ]
      }
      community_groups: {
        Row: {
          city_id: string
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: Json | null
          district_id: string
          id: string
          image_path: string | null
          join_policy: Database["public"]["Enums"]["join_policy"]
          mosque_id: string | null
          name: Json
          neighborhood_id: string | null
          slug: string
          status: Database["public"]["Enums"]["group_status"]
          updated_at: string
        }
        Insert: {
          city_id: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: Json | null
          district_id: string
          id?: string
          image_path?: string | null
          join_policy?: Database["public"]["Enums"]["join_policy"]
          mosque_id?: string | null
          name: Json
          neighborhood_id?: string | null
          slug: string
          status?: Database["public"]["Enums"]["group_status"]
          updated_at?: string
        }
        Update: {
          city_id?: string
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: Json | null
          district_id?: string
          id?: string
          image_path?: string | null
          join_policy?: Database["public"]["Enums"]["join_policy"]
          mosque_id?: string | null
          name?: Json
          neighborhood_id?: string | null
          slug?: string
          status?: Database["public"]["Enums"]["group_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_groups_district_id_city_id_fkey"
            columns: ["district_id", "city_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id", "city_id"]
          },
          {
            foreignKeyName: "community_groups_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_groups_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "community_groups_neighborhood_id_district_id_fkey"
            columns: ["neighborhood_id", "district_id"]
            isOneToOne: false
            referencedRelation: "neighborhoods"
            referencedColumns: ["id", "district_id"]
          },
        ]
      }
      contact_messages: {
        Row: {
          assigned_to: string | null
          city_id: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          locale: string
          message: string
          mosque_name: string | null
          status: Database["public"]["Enums"]["message_status"]
          subject: Database["public"]["Enums"]["contact_subject"]
          updated_at: string
        }
        Insert: {
          assigned_to?: string | null
          city_id?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          locale?: string
          message: string
          mosque_name?: string | null
          status?: Database["public"]["Enums"]["message_status"]
          subject: Database["public"]["Enums"]["contact_subject"]
          updated_at?: string
        }
        Update: {
          assigned_to?: string | null
          city_id?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          locale?: string
          message?: string
          mosque_name?: string | null
          status?: Database["public"]["Enums"]["message_status"]
          subject?: Database["public"]["Enums"]["contact_subject"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contact_messages_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      countries: {
        Row: {
          code: string
          created_at: string
          id: string
          name: Json
        }
        Insert: {
          code: string
          created_at?: string
          id?: string
          name: Json
        }
        Update: {
          code?: string
          created_at?: string
          id?: string
          name?: Json
        }
        Relationships: []
      }
      districts: {
        Row: {
          boundary: unknown
          boundary_status: Database["public"]["Enums"]["boundary_status"]
          city_id: string
          created_at: string
          id: string
          name: Json
          slug: string
          updated_at: string
        }
        Insert: {
          boundary?: unknown
          boundary_status?: Database["public"]["Enums"]["boundary_status"]
          city_id: string
          created_at?: string
          id?: string
          name: Json
          slug: string
          updated_at?: string
        }
        Update: {
          boundary?: unknown
          boundary_status?: Database["public"]["Enums"]["boundary_status"]
          city_id?: string
          created_at?: string
          id?: string
          name?: Json
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "districts_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      event_categories: {
        Row: {
          id: string
          name: Json
          slug: string
          sort: number
        }
        Insert: {
          id?: string
          name: Json
          slug: string
          sort?: number
        }
        Update: {
          id?: string
          name?: Json
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      event_interests: {
        Row: {
          created_at: string
          event_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          event_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          event_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_interests_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          category_id: string | null
          city_id: string
          contact: Json
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: Json | null
          ends_at: string | null
          id: string
          image_path: string | null
          is_published: boolean
          location: unknown
          location_text: Json | null
          mosque_id: string | null
          organizer_name: string | null
          slug: string
          starts_at: string
          title: Json
          updated_at: string
        }
        Insert: {
          category_id?: string | null
          city_id: string
          contact?: Json
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: Json | null
          ends_at?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          location?: unknown
          location_text?: Json | null
          mosque_id?: string | null
          organizer_name?: string | null
          slug: string
          starts_at: string
          title: Json
          updated_at?: string
        }
        Update: {
          category_id?: string | null
          city_id?: string
          contact?: Json
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: Json | null
          ends_at?: string | null
          id?: string
          image_path?: string | null
          is_published?: boolean
          location?: unknown
          location_text?: Json | null
          mosque_id?: string | null
          organizer_name?: string | null
          slug?: string
          starts_at?: string
          title?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "event_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      fajr_stories: {
        Row: {
          author_id: string | null
          body: Json
          category_id: string | null
          city_id: string | null
          consent_confirmed: boolean
          cover_alt: Json | null
          cover_path: string | null
          created_at: string
          deleted_at: string | null
          excerpt: Json | null
          id: string
          is_featured: boolean
          published_at: string | null
          seo: Json
          slug: string
          status: Database["public"]["Enums"]["story_status"]
          title: Json
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          body: Json
          category_id?: string | null
          city_id?: string | null
          consent_confirmed?: boolean
          cover_alt?: Json | null
          cover_path?: string | null
          created_at?: string
          deleted_at?: string | null
          excerpt?: Json | null
          id?: string
          is_featured?: boolean
          published_at?: string | null
          seo?: Json
          slug: string
          status?: Database["public"]["Enums"]["story_status"]
          title: Json
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          body?: Json
          category_id?: string | null
          city_id?: string | null
          consent_confirmed?: boolean
          cover_alt?: Json | null
          cover_path?: string | null
          created_at?: string
          deleted_at?: string | null
          excerpt?: Json | null
          id?: string
          is_featured?: boolean
          published_at?: string | null
          seo?: Json
          slug?: string
          status?: Database["public"]["Enums"]["story_status"]
          title?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fajr_stories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "story_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fajr_stories_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      group_members: {
        Row: {
          group_id: string
          joined_at: string
          role: Database["public"]["Enums"]["group_role"]
          status: Database["public"]["Enums"]["member_status"]
          user_id: string
        }
        Insert: {
          group_id: string
          joined_at?: string
          role?: Database["public"]["Enums"]["group_role"]
          status?: Database["public"]["Enums"]["member_status"]
          user_id: string
        }
        Update: {
          group_id?: string
          joined_at?: string
          role?: Database["public"]["Enums"]["group_role"]
          status?: Database["public"]["Enums"]["member_status"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "community_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      media: {
        Row: {
          alt: Json | null
          bucket: string
          city_id: string | null
          created_at: string
          height: number | null
          id: string
          mime: string
          path: string
          people_consent: boolean
          size_bytes: number
          uploaded_by: string | null
          width: number | null
        }
        Insert: {
          alt?: Json | null
          bucket: string
          city_id?: string | null
          created_at?: string
          height?: number | null
          id?: string
          mime: string
          path: string
          people_consent?: boolean
          size_bytes: number
          uploaded_by?: string | null
          width?: number | null
        }
        Update: {
          alt?: Json | null
          bucket?: string
          city_id?: string | null
          created_at?: string
          height?: number | null
          id?: string
          mime?: string
          path?: string
          people_consent?: boolean
          size_bytes?: number
          uploaded_by?: string | null
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "media_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      mosque_choices: {
        Row: {
          created_at: string
          full_name: string
          id: string
          locale: string
          mosque_id: string
          phone: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          full_name: string
          id?: string
          locale?: string
          mosque_id: string
          phone: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          locale?: string
          mosque_id?: string
          phone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "mosque_choices_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mosque_choices_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      mosque_images: {
        Row: {
          alt: Json | null
          created_at: string
          id: string
          mosque_id: string
          path: string
          sort: number
        }
        Insert: {
          alt?: Json | null
          created_at?: string
          id?: string
          mosque_id: string
          path: string
          sort?: number
        }
        Update: {
          alt?: Json | null
          created_at?: string
          id?: string
          mosque_id?: string
          path?: string
          sort?: number
        }
        Relationships: [
          {
            foreignKeyName: "mosque_images_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mosque_images_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      mosque_verification_requests: {
        Row: {
          checklist: Json
          created_at: string
          id: string
          mosque_id: string
          notes: string | null
          requested_by: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["request_status"]
        }
        Insert: {
          checklist?: Json
          created_at?: string
          id?: string
          mosque_id: string
          notes?: string | null
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["request_status"]
        }
        Update: {
          checklist?: Json
          created_at?: string
          id?: string
          mosque_id?: string
          notes?: string | null
          requested_by?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["request_status"]
        }
        Relationships: [
          {
            foreignKeyName: "mosque_verification_requests_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mosque_verification_requests_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      mosques: {
        Row: {
          address: Json | null
          capacity: number | null
          capacity_verified: boolean
          city_id: string
          contact_email: string | null
          contact_phone: string | null
          contact_public: boolean
          created_at: string
          created_by: string | null
          deleted_at: string | null
          description: Json | null
          district_id: string | null
          facilities: Json
          id: string
          imam_name: string | null
          imam_public: boolean
          is_published: boolean
          location: unknown
          main_image_path: string | null
          name: Json
          neighborhood_id: string | null
          slug: string
          source: Database["public"]["Enums"]["mosque_source"]
          source_ref: string | null
          updated_at: string
          verification_status: Database["public"]["Enums"]["verification_status"]
          verified_at: string | null
          verified_by: string | null
        }
        Insert: {
          address?: Json | null
          capacity?: number | null
          capacity_verified?: boolean
          city_id: string
          contact_email?: string | null
          contact_phone?: string | null
          contact_public?: boolean
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: Json | null
          district_id?: string | null
          facilities?: Json
          id?: string
          imam_name?: string | null
          imam_public?: boolean
          is_published?: boolean
          location?: unknown
          main_image_path?: string | null
          name: Json
          neighborhood_id?: string | null
          slug: string
          source?: Database["public"]["Enums"]["mosque_source"]
          source_ref?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          address?: Json | null
          capacity?: number | null
          capacity_verified?: boolean
          city_id?: string
          contact_email?: string | null
          contact_phone?: string | null
          contact_public?: boolean
          created_at?: string
          created_by?: string | null
          deleted_at?: string | null
          description?: Json | null
          district_id?: string | null
          facilities?: Json
          id?: string
          imam_name?: string | null
          imam_public?: boolean
          is_published?: boolean
          location?: unknown
          main_image_path?: string | null
          name?: Json
          neighborhood_id?: string | null
          slug?: string
          source?: Database["public"]["Enums"]["mosque_source"]
          source_ref?: string | null
          updated_at?: string
          verification_status?: Database["public"]["Enums"]["verification_status"]
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mosques_district_id_city_id_fkey"
            columns: ["district_id", "city_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id", "city_id"]
          },
          {
            foreignKeyName: "mosques_neighborhood_id_district_id_fkey"
            columns: ["neighborhood_id", "district_id"]
            isOneToOne: false
            referencedRelation: "neighborhoods"
            referencedColumns: ["id", "district_id"]
          },
        ]
      }
      neighborhoods: {
        Row: {
          boundary: unknown
          boundary_status: Database["public"]["Enums"]["boundary_status"]
          city_id: string
          created_at: string
          district_id: string
          id: string
          name: Json
          slug: string
          updated_at: string
        }
        Insert: {
          boundary?: unknown
          boundary_status?: Database["public"]["Enums"]["boundary_status"]
          city_id: string
          created_at?: string
          district_id: string
          id?: string
          name: Json
          slug: string
          updated_at?: string
        }
        Update: {
          boundary?: unknown
          boundary_status?: Database["public"]["Enums"]["boundary_status"]
          city_id?: string
          created_at?: string
          district_id?: string
          id?: string
          name?: Json
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "neighborhoods_district_id_city_id_fkey"
            columns: ["district_id", "city_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id", "city_id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          payload: Json
          read_at: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          payload?: Json
          read_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          payload?: Json
          read_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: Json
        }
        Relationships: []
      }
      profiles: {
        Row: {
          age_confirmed: boolean
          avatar_path: string | null
          city_id: string | null
          created_at: string
          deleted_at: string | null
          display_name: string | null
          district_id: string | null
          full_name: string | null
          id: string
          locale: string
          neighborhood_id: string | null
          phone: string | null
          preferred_mosque_id: string | null
          updated_at: string
        }
        Insert: {
          age_confirmed?: boolean
          avatar_path?: string | null
          city_id?: string | null
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          district_id?: string | null
          full_name?: string | null
          id: string
          locale?: string
          neighborhood_id?: string | null
          phone?: string | null
          preferred_mosque_id?: string | null
          updated_at?: string
        }
        Update: {
          age_confirmed?: boolean
          avatar_path?: string | null
          city_id?: string | null
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          district_id?: string | null
          full_name?: string | null
          id?: string
          locale?: string
          neighborhood_id?: string | null
          phone?: string | null
          preferred_mosque_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_neighborhood_id_fkey"
            columns: ["neighborhood_id"]
            isOneToOne: false
            referencedRelation: "neighborhoods"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_preferred_mosque_fk"
            columns: ["preferred_mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_preferred_mosque_fk"
            columns: ["preferred_mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          bucket: string
          hits: number
          key_hash: string
          window_start: string
        }
        Insert: {
          bucket: string
          hits?: number
          key_hash: string
          window_start: string
        }
        Update: {
          bucket?: string
          hits?: number
          key_hash?: string
          window_start?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          permission: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Insert: {
          permission: string
          role: Database["public"]["Enums"]["app_role"]
        }
        Update: {
          permission?: string
          role?: Database["public"]["Enums"]["app_role"]
        }
        Relationships: []
      }
      story_categories: {
        Row: {
          id: string
          name: Json
          slug: string
          sort: number
        }
        Insert: {
          id?: string
          name: Json
          slug: string
          sort?: number
        }
        Update: {
          id?: string
          name?: Json
          slug?: string
          sort?: number
        }
        Relationships: []
      }
      story_images: {
        Row: {
          caption: Json | null
          id: string
          path: string
          sort: number
          story_id: string
        }
        Insert: {
          caption?: Json | null
          id?: string
          path: string
          sort?: number
          story_id: string
        }
        Update: {
          caption?: Json | null
          id?: string
          path?: string
          sort?: number
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_images_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "fajr_stories"
            referencedColumns: ["id"]
          },
        ]
      }
      translations: {
        Row: {
          key: string
          locale: string
          updated_at: string
          updated_by: string | null
          value: string
        }
        Insert: {
          key: string
          locale: string
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          key?: string
          locale?: string
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      user_permissions: {
        Row: {
          city_id: string | null
          created_at: string
          created_by: string | null
          granted: boolean
          id: string
          permission: string
          user_id: string
        }
        Insert: {
          city_id?: string | null
          created_at?: string
          created_by?: string | null
          granted: boolean
          id?: string
          permission: string
          user_id: string
        }
        Update: {
          city_id?: string | null
          created_at?: string
          created_by?: string | null
          granted?: boolean
          id?: string
          permission?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          city_id: string | null
          created_at: string
          district_id: string | null
          granted_by: string | null
          group_id: string | null
          id: string
          mosque_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          city_id?: string | null
          created_at?: string
          district_id?: string | null
          granted_by?: string | null
          group_id?: string | null
          id?: string
          mosque_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          city_id?: string | null
          created_at?: string
          district_id?: string | null
          granted_by?: string | null
          group_id?: string | null
          id?: string
          mosque_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_group_fk"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "community_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_mosque_fk"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_mosque_fk"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      volunteer_activities: {
        Row: {
          city_id: string
          coordinator_id: string | null
          created_at: string
          description: Json | null
          ends_at: string | null
          id: string
          mosque_id: string | null
          starts_at: string | null
          status: Database["public"]["Enums"]["activity_status"]
          title: Json
          updated_at: string
          volunteers_needed: number | null
        }
        Insert: {
          city_id: string
          coordinator_id?: string | null
          created_at?: string
          description?: Json | null
          ends_at?: string | null
          id?: string
          mosque_id?: string | null
          starts_at?: string | null
          status?: Database["public"]["Enums"]["activity_status"]
          title: Json
          updated_at?: string
          volunteers_needed?: number | null
        }
        Update: {
          city_id?: string
          coordinator_id?: string | null
          created_at?: string
          description?: Json | null
          ends_at?: string | null
          id?: string
          mosque_id?: string | null
          starts_at?: string | null
          status?: Database["public"]["Enums"]["activity_status"]
          title?: Json
          updated_at?: string
          volunteers_needed?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_activities_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_activities_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "mosques"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_activities_mosque_id_fkey"
            columns: ["mosque_id"]
            isOneToOne: false
            referencedRelation: "public_mosques"
            referencedColumns: ["id"]
          },
        ]
      }
      volunteer_assignments: {
        Row: {
          activity_id: string
          created_at: string
          status: Database["public"]["Enums"]["assignment_status"]
          updated_at: string
          volunteer_id: string
        }
        Insert: {
          activity_id: string
          created_at?: string
          status?: Database["public"]["Enums"]["assignment_status"]
          updated_at?: string
          volunteer_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          status?: Database["public"]["Enums"]["assignment_status"]
          updated_at?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_assignments_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "volunteer_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_assignments_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      volunteer_profile_skills: {
        Row: {
          skill_id: string
          user_id: string
        }
        Insert: {
          skill_id: string
          user_id: string
        }
        Update: {
          skill_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_profile_skills_skill_id_fkey"
            columns: ["skill_id"]
            isOneToOne: false
            referencedRelation: "volunteer_skills"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_profile_skills_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "volunteer_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      volunteer_profiles: {
        Row: {
          availability: string[]
          city_id: string
          consent_at: string
          created_at: string
          district_id: string | null
          phone: string | null
          skills_note: string | null
          status: Database["public"]["Enums"]["volunteer_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          availability?: string[]
          city_id: string
          consent_at?: string
          created_at?: string
          district_id?: string | null
          phone?: string | null
          skills_note?: string | null
          status?: Database["public"]["Enums"]["volunteer_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          availability?: string[]
          city_id?: string
          consent_at?: string
          created_at?: string
          district_id?: string | null
          phone?: string | null
          skills_note?: string | null
          status?: Database["public"]["Enums"]["volunteer_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "volunteer_profiles_city_id_fkey"
            columns: ["city_id"]
            isOneToOne: false
            referencedRelation: "cities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "volunteer_profiles_district_id_fkey"
            columns: ["district_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id"]
          },
        ]
      }
      volunteer_skills: {
        Row: {
          id: string
          name: Json
          slug: string
          sort: number
        }
        Insert: {
          id?: string
          name: Json
          slug: string
          sort?: number
        }
        Update: {
          id?: string
          name?: Json
          slug?: string
          sort?: number
        }
        Relationships: []
      }
    }
    Views: {
      public_mosques: {
        Row: {
          address: Json | null
          capacity: number | null
          city_id: string | null
          city_name: Json | null
          contact_email: string | null
          contact_phone: string | null
          description: Json | null
          district_id: string | null
          district_name: Json | null
          facilities: Json | null
          id: string | null
          is_verified: boolean | null
          imam_name: string | null
          lat: number | null
          lng: number | null
          location: unknown
          main_image_path: string | null
          name: Json | null
          neighborhood_id: string | null
          neighborhood_name: Json | null
          slug: string | null
          source: string | null
          source_ref: string | null
          updated_at: string | null
          verified_at: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mosques_district_id_city_id_fkey"
            columns: ["district_id", "city_id"]
            isOneToOne: false
            referencedRelation: "districts"
            referencedColumns: ["id", "city_id"]
          },
          {
            foreignKeyName: "mosques_neighborhood_id_district_id_fkey"
            columns: ["neighborhood_id", "district_id"]
            isOneToOne: false
            referencedRelation: "neighborhoods"
            referencedColumns: ["id", "district_id"]
          },
        ]
      }
    }
    Functions: {
      admin_overview_stats: { Args: { p_city?: string }; Returns: Json }
      choose_mosque: {
        Args: {
          p_client_key?: string
          p_full_name: string
          p_locale?: string
          p_mosque: string
          p_phone: string
        }
        Returns: undefined
      }
      event_interest_count: { Args: { p_event: string }; Returns: number }
      map_boundaries: { Args: { p_city?: string }; Returns: Json }
      map_cities: {
        Args: never
        Returns: {
          id: string
          lat: number
          lng: number
          name: Json
          slug: string
        }[]
      }
      mosque_choice_count: { Args: { p_mosque: string }; Returns: number }
      mosques_geojson: {
        Args: {
          p_city?: string
          p_district?: string
          p_max_lat?: number
          p_max_lng?: number
          p_min_lat?: number
          p_min_lng?: number
          p_neighborhood?: string
          p_query?: string
        }
        Returns: Json
      }
      nearby_mosques: {
        Args: {
          p_lat: number
          p_limit?: number
          p_lng: number
          p_radius_m?: number
        }
        Returns: {
          distance_m: number
          district_name: Json
          id: string
          lat: number
          lng: number
          name: Json
          neighborhood_name: Json
          slug: string
        }[]
      }
      recommend_mosques: {
        Args: {
          p_lat?: number
          p_limit?: number
          p_lng?: number
          p_neighborhood?: string
        }
        Returns: {
          distance_m: number
          district_name: Json
          id: string
          name: Json
          neighborhood_name: Json
          same_neighborhood: boolean
          slug: string
        }[]
      }
      request_account_deletion: { Args: never; Returns: undefined }
      submit_contact_message: {
        Args: {
          p_city?: string
          p_client_key?: string
          p_email: string
          p_full_name: string
          p_locale?: string
          p_message: string
          p_mosque_name?: string
          p_subject: Database["public"]["Enums"]["contact_subject"]
        }
        Returns: string
      }
    }
    Enums: {
      activity_status:
        | "planned"
        | "needs_volunteers"
        | "staffed"
        | "completed"
        | "cancelled"
      announcement_scope: "platform" | "city" | "mosque" | "group"
      app_role:
        | "super_admin"
        | "city_admin"
        | "district_coordinator"
        | "mosque_manager"
        | "community_coordinator"
        | "content_editor"
        | "volunteer_coordinator"
      assignment_status: "invited" | "accepted" | "declined" | "completed"
      boundary_status: "none" | "draft" | "verified"
      contact_subject:
        | "general"
        | "mosque_registration"
        | "partnership"
        | "volunteer"
        | "technical"
        | "other"
      group_role: "member" | "coordinator"
      group_status: "active" | "archived"
      join_policy: "open" | "approval"
      member_status: "pending" | "active"
      message_status: "new" | "read" | "replied" | "archived"
      mosque_source: "team" | "openstreetmap" | "overture"
      request_status: "pending" | "approved" | "rejected" | "changes_requested"
      story_status: "draft" | "review" | "published" | "archived"
      verification_status:
        | "draft"
        | "pending"
        | "verified"
        | "rejected"
        | "changes_requested"
      volunteer_status: "new" | "contacted" | "active" | "paused"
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
      activity_status: [
        "planned",
        "needs_volunteers",
        "staffed",
        "completed",
        "cancelled",
      ],
      announcement_scope: ["platform", "city", "mosque", "group"],
      app_role: [
        "super_admin",
        "city_admin",
        "district_coordinator",
        "mosque_manager",
        "community_coordinator",
        "content_editor",
        "volunteer_coordinator",
      ],
      assignment_status: ["invited", "accepted", "declined", "completed"],
      boundary_status: ["none", "draft", "verified"],
      contact_subject: [
        "general",
        "mosque_registration",
        "partnership",
        "volunteer",
        "technical",
        "other",
      ],
      group_role: ["member", "coordinator"],
      group_status: ["active", "archived"],
      join_policy: ["open", "approval"],
      member_status: ["pending", "active"],
      message_status: ["new", "read", "replied", "archived"],
      mosque_source: ["team", "openstreetmap", "overture"],
      request_status: ["pending", "approved", "rejected", "changes_requested"],
      story_status: ["draft", "review", "published", "archived"],
      verification_status: [
        "draft",
        "pending",
        "verified",
        "rejected",
        "changes_requested",
      ],
      volunteer_status: ["new", "contacted", "active", "paused"],
    },
  },
} as const
