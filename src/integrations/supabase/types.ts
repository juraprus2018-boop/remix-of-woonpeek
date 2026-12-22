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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ad_slots: {
        Row: {
          ad_code: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          slot_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          slot_key: string
          updated_at?: string
        }
        Update: {
          ad_code?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          slot_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      admin_sent_emails: {
        Row: {
          created_at: string
          html_content: string | null
          id: string
          opened_at: string | null
          recipient_email: string
          recipient_name: string | null
          sent_by: string
          status: string
          subject: string
          template_name: string
          tracking_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          html_content?: string | null
          id?: string
          opened_at?: string | null
          recipient_email: string
          recipient_name?: string | null
          sent_by: string
          status?: string
          subject: string
          template_name: string
          tracking_id?: string
        }
        Update: {
          created_at?: string
          html_content?: string | null
          id?: string
          opened_at?: string | null
          recipient_email?: string
          recipient_name?: string | null
          sent_by?: string
          status?: string
          subject?: string
          template_name?: string
          tracking_id?: string
        }
        Relationships: []
      }
      agencies: {
        Row: {
          city: string | null
          created_at: string
          description: string | null
          email: string | null
          feed_last_count: number | null
          feed_last_message: string | null
          feed_last_status: string | null
          feed_last_sync_at: string | null
          feed_type: string
          feed_url: string | null
          id: string
          is_visible: boolean
          logo_url: string | null
          name: string
          owner_user_id: string
          phone: string | null
          slug: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          feed_last_count?: number | null
          feed_last_message?: string | null
          feed_last_status?: string | null
          feed_last_sync_at?: string | null
          feed_type?: string
          feed_url?: string | null
          id?: string
          is_visible?: boolean
          logo_url?: string | null
          name: string
          owner_user_id: string
          phone?: string | null
          slug: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          city?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          feed_last_count?: number | null
          feed_last_message?: string | null
          feed_last_status?: string | null
          feed_last_sync_at?: string | null
          feed_type?: string
          feed_url?: string | null
          id?: string
          is_visible?: boolean
          logo_url?: string | null
          name?: string
          owner_user_id?: string
          phone?: string | null
          slug?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      agency_claim_requests: {
        Row: {
          city: string | null
          contact_name: string | null
          created_at: string
          email: string
          id: string
          office_name: string
          phone: string | null
          status: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          contact_name?: string | null
          created_at?: string
          email: string
          id?: string
          office_name: string
          phone?: string | null
          status?: string
          website?: string | null
        }
        Update: {
          city?: string | null
          contact_name?: string | null
          created_at?: string
          email?: string
          id?: string
          office_name?: string
          phone?: string | null
          status?: string
          website?: string | null
        }
        Relationships: []
      }
      agency_events: {
        Row: {
          agency_id: string
          created_at: string
          event_type: string
          id: string
          property_id: string | null
        }
        ComputedFields: never
        Insert: {
          agency_id: string
          created_at?: string
          event_type: string
          id?: string
          property_id?: string | null
        }
        Update: {
          agency_id?: string
          created_at?: string
          event_type?: string
          id?: string
          property_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agency_events_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agency_events_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      amenity_cache: {
        Row: {
          cache_key: string
          results: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          results: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          cache_key?: string
          results?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      blog_generation_log: {
        Row: {
          created_at: string
          id: string
          message: string | null
          slug: string | null
          status: string
          trigger: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          slug?: string | null
          status: string
          trigger?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          slug?: string | null
          status?: string
          trigger?: string | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string
          content: string
          cover_image: string | null
          created_at: string
          excerpt: string | null
          id: string
          meta_description: string | null
          meta_title: string | null
          published_at: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          cover_image?: string | null
          created_at?: string
          excerpt?: string | null
          id?: string
          meta_description?: string | null
          meta_title?: string | null
          published_at?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      cbs_stats_cache: {
        Row: {
          city_name: string
          city_slug: string
          created_at: string
          data: NonNullable<Json>
          fetched_at: string
          id: string
          region_code: string | null
        }
        ComputedFields: never
        Insert: {
          city_name: string
          city_slug: string
          created_at?: string
          data?: NonNullable<Json>
          fetched_at?: string
          id?: string
          region_code?: string | null
        }
        Update: {
          city_name?: string
          city_slug?: string
          created_at?: string
          data?: NonNullable<Json>
          fetched_at?: string
          id?: string
          region_code?: string | null
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          is_read: boolean
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          is_read?: boolean
          sender_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          is_read?: boolean
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      city_guides: {
        Row: {
          city: string
          city_slug: string
          created_at: string
          generated_by: string | null
          housing_market_info: string | null
          id: string
          intro: string | null
          meta_description: string | null
          meta_title: string | null
          neighborhoods_info: string | null
          parking_info: string | null
          practical_tips: string | null
          registration_info: string | null
          schools_info: string | null
          transport_info: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city: string
          city_slug: string
          created_at?: string
          generated_by?: string | null
          housing_market_info?: string | null
          id?: string
          intro?: string | null
          meta_description?: string | null
          meta_title?: string | null
          neighborhoods_info?: string | null
          parking_info?: string | null
          practical_tips?: string | null
          registration_info?: string | null
          schools_info?: string | null
          transport_info?: string | null
          updated_at?: string
        }
        Update: {
          city?: string
          city_slug?: string
          created_at?: string
          generated_by?: string | null
          housing_market_info?: string | null
          id?: string
          intro?: string | null
          meta_description?: string | null
          meta_title?: string | null
          neighborhoods_info?: string | null
          parking_info?: string | null
          practical_tips?: string | null
          registration_info?: string | null
          schools_info?: string | null
          transport_info?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      city_realtors: {
        Row: {
          address: string | null
          city: string
          created_at: string
          id: string
          name: string
          phone: string | null
          photo_url: string | null
          place_id: string | null
          rating: number | null
          reviews_count: number | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city: string
          created_at?: string
          id?: string
          name: string
          phone?: string | null
          photo_url?: string | null
          place_id?: string | null
          rating?: number | null
          reviews_count?: number | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          address?: string | null
          city?: string
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
          photo_url?: string | null
          place_id?: string | null
          rating?: number | null
          reviews_count?: number | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      conversations: {
        Row: {
          admin_id: string | null
          admin_unread_count: number
          created_at: string
          id: string
          is_closed: boolean
          last_message_at: string
          subject: string | null
          updated_at: string
          user_id: string
          user_unread_count: number
        }
        ComputedFields: never
        Insert: {
          admin_id?: string | null
          admin_unread_count?: number
          created_at?: string
          id?: string
          is_closed?: boolean
          last_message_at?: string
          subject?: string | null
          updated_at?: string
          user_id: string
          user_unread_count?: number
        }
        Update: {
          admin_id?: string | null
          admin_unread_count?: number
          created_at?: string
          id?: string
          is_closed?: boolean
          last_message_at?: string
          subject?: string | null
          updated_at?: string
          user_id?: string
          user_unread_count?: number
        }
        Relationships: []
      }
      daily_alert_subscribers: {
        Row: {
          city: string | null
          created_at: string
          email: string
          filter_key: string
          id: string
          is_active: boolean
          last_notified_at: string | null
          listing_type: string | null
          max_price: number | null
          min_price: number | null
          min_rooms: number | null
          phone_number: string | null
          property_type: string | null
          search_label: string | null
          source: string | null
          subscribed_at: string
          unsubscribed_at: string | null
          updated_at: string
          user_id: string | null
          whatsapp_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          email: string
          filter_key?: string
          id?: string
          is_active?: boolean
          last_notified_at?: string | null
          listing_type?: string | null
          max_price?: number | null
          min_price?: number | null
          min_rooms?: number | null
          phone_number?: string | null
          property_type?: string | null
          search_label?: string | null
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp_enabled?: boolean
        }
        Update: {
          city?: string | null
          created_at?: string
          email?: string
          filter_key?: string
          id?: string
          is_active?: boolean
          last_notified_at?: string | null
          listing_type?: string | null
          max_price?: number | null
          min_price?: number | null
          min_rooms?: number | null
          phone_number?: string | null
          property_type?: string | null
          search_label?: string | null
          source?: string | null
          subscribed_at?: string
          unsubscribed_at?: string | null
          updated_at?: string
          user_id?: string | null
          whatsapp_enabled?: boolean
        }
        Relationships: []
      }
      daisycon_banners: {
        Row: {
          advertiser_name: string | null
          click_url: string
          created_at: string
          feed_id: string | null
          height: number | null
          id: string
          image_url: string
          is_active: boolean
          last_seen_at: string
          material_id: string
          media_id: number
          name: string | null
          program_id: number
          updated_at: string
          width: number | null
        }
        ComputedFields: never
        Insert: {
          advertiser_name?: string | null
          click_url: string
          created_at?: string
          feed_id?: string | null
          height?: number | null
          id?: string
          image_url: string
          is_active?: boolean
          last_seen_at?: string
          material_id: string
          media_id: number
          name?: string | null
          program_id: number
          updated_at?: string
          width?: number | null
        }
        Update: {
          advertiser_name?: string | null
          click_url?: string
          created_at?: string
          feed_id?: string | null
          height?: number | null
          id?: string
          image_url?: string
          is_active?: boolean
          last_seen_at?: string
          material_id?: string
          media_id?: number
          name?: string | null
          program_id?: number
          updated_at?: string
          width?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "daisycon_banners_feed_id_fkey"
            columns: ["feed_id"]
            isOneToOne: false
            referencedRelation: "daisycon_feeds"
            referencedColumns: ["id"]
          },
        ]
      }
      daisycon_clicks: {
        Row: {
          created_at: string
          id: string
          page_url: string | null
          property_id: string | null
          session_id: string | null
          source_site: string | null
          source_url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          page_url?: string | null
          property_id?: string | null
          session_id?: string | null
          source_site?: string | null
          source_url: string
        }
        Update: {
          created_at?: string
          id?: string
          page_url?: string | null
          property_id?: string | null
          session_id?: string | null
          source_site?: string | null
          source_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "daisycon_clicks_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      daisycon_feeds: {
        Row: {
          created_at: string
          feed_url: string | null
          id: string
          is_active: boolean
          last_import_at: string | null
          logo_url: string | null
          media_id: number
          name: string
          program_id: number
          properties_imported: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feed_url?: string | null
          id?: string
          is_active?: boolean
          last_import_at?: string | null
          logo_url?: string | null
          media_id: number
          name: string
          program_id: number
          properties_imported?: number | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          feed_url?: string | null
          id?: string
          is_active?: boolean
          last_import_at?: string | null
          logo_url?: string | null
          media_id?: number
          name?: string
          program_id?: number
          properties_imported?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      daisycon_tokens: {
        Row: {
          access_token: string
          created_at: string
          expires_at: string
          id: string
          refresh_token: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          created_at?: string
          expires_at: string
          id?: string
          refresh_token: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          created_at?: string
          expires_at?: string
          id?: string
          refresh_token?: string
          updated_at?: string
        }
        Relationships: []
      }
      extra_cities: {
        Row: {
          created_at: string
          id: string
          is_visible: boolean
          name: string
          property_count: number
          slug: string | null
          source: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_visible?: boolean
          name: string
          property_count?: number
          slug?: never
          source?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_visible?: boolean
          name?: string
          property_count?: number
          slug?: never
          source?: string
          updated_at?: string
        }
        Relationships: []
      }
      facebook_daily_posts: {
        Row: {
          caption: string
          city: string | null
          created_at: string
          error: string | null
          facebook_post_id: string | null
          instagram_post_id: string | null
          kind: string
          post_date: string
          status: string
          url: string
        }
        ComputedFields: never
        Insert: {
          caption: string
          city?: string | null
          created_at?: string
          error?: string | null
          facebook_post_id?: string | null
          instagram_post_id?: string | null
          kind: string
          post_date: string
          status?: string
          url: string
        }
        Update: {
          caption?: string
          city?: string | null
          created_at?: string
          error?: string | null
          facebook_post_id?: string | null
          instagram_post_id?: string | null
          kind?: string
          post_date?: string
          status?: string
          url?: string
        }
        Relationships: []
      }
      facebook_group_posts: {
        Row: {
          group_id: string
          id: string
          posted_at: string
          property_id: string
        }
        ComputedFields: never
        Insert: {
          group_id: string
          id?: string
          posted_at?: string
          property_id: string
        }
        Update: {
          group_id?: string
          id?: string
          posted_at?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "facebook_group_posts_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "facebook_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "facebook_group_posts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      facebook_groups: {
        Row: {
          city: string | null
          created_at: string
          group_url: string
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          group_url: string
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          created_at?: string
          group_url?: string
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      facebook_video_jobs: {
        Row: {
          created_at: string
          day: string
          details: NonNullable<Json>
          permalink_url: string | null
          property_id: string | null
          render_id: string | null
          status: string
          updated_at: string
          video_id: string | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          details?: NonNullable<Json>
          permalink_url?: string | null
          property_id?: string | null
          render_id?: string | null
          status?: string
          updated_at?: string
          video_id?: string | null
          video_url?: string | null
        }
        Update: {
          created_at?: string
          day?: string
          details?: NonNullable<Json>
          permalink_url?: string | null
          property_id?: string | null
          render_id?: string | null
          status?: string
          updated_at?: string
          video_id?: string | null
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "facebook_video_jobs_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          created_at: string
          id: string
          last_notified_at: string | null
          last_price_seen: number | null
          last_status_seen: string | null
          notify_changes: boolean
          property_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_notified_at?: string | null
          last_price_seen?: number | null
          last_status_seen?: string | null
          notify_changes?: boolean
          property_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_notified_at?: string | null
          last_price_seen?: number | null
          last_status_seen?: string | null
          notify_changes?: boolean
          property_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      google_indexing_log: {
        Row: {
          created_at: string
          id: string
          response_body: string | null
          response_status: number | null
          status: string
          url: string
          url_type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          response_body?: string | null
          response_status?: number | null
          status?: string
          url: string
          url_type?: string
        }
        Update: {
          created_at?: string
          id?: string
          response_body?: string | null
          response_status?: number | null
          status?: string
          url?: string
          url_type?: string
        }
        Relationships: []
      }
      google_rank_tracking: {
        Row: {
          clicks: number | null
          created_at: string
          ctr: number | null
          id: string
          impressions: number | null
          keyword: string
          position: number | null
          tracked_date: string
          tracked_url: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number | null
          created_at?: string
          ctr?: number | null
          id?: string
          impressions?: number | null
          keyword: string
          position?: number | null
          tracked_date?: string
          tracked_url: string
        }
        Update: {
          clicks?: number | null
          created_at?: string
          ctr?: number | null
          id?: string
          impressions?: number | null
          keyword?: string
          position?: number | null
          tracked_date?: string
          tracked_url?: string
        }
        Relationships: []
      }
      housing_applications: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          property_id: string | null
          status: string
          title: string
          updated_at: string
          url: string | null
          user_id: string
          viewing_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          property_id?: string | null
          status?: string
          title: string
          updated_at?: string
          url?: string | null
          user_id: string
          viewing_at?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          property_id?: string | null
          status?: string
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
          viewing_at?: string | null
        }
        Relationships: []
      }
      import_jobs: {
        Row: {
          completed_at: string | null
          created_at: string
          errors: number | null
          feed_id: string | null
          feed_name: string | null
          id: string
          imported: number | null
          message: string | null
          processed_feeds: number | null
          skipped: number | null
          started_at: string
          status: string
          total_feeds: number | null
          type: string
          updated: number | null
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          errors?: number | null
          feed_id?: string | null
          feed_name?: string | null
          id?: string
          imported?: number | null
          message?: string | null
          processed_feeds?: number | null
          skipped?: number | null
          started_at?: string
          status?: string
          total_feeds?: number | null
          type?: string
          updated?: number | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          errors?: number | null
          feed_id?: string | null
          feed_name?: string | null
          id?: string
          imported?: number | null
          message?: string | null
          processed_feeds?: number | null
          skipped?: number | null
          started_at?: string
          status?: string
          total_feeds?: number | null
          type?: string
          updated?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "import_jobs_feed_id_fkey"
            columns: ["feed_id"]
            isOneToOne: false
            referencedRelation: "daisycon_feeds"
            referencedColumns: ["id"]
          },
        ]
      }
      livability_cache: {
        Row: {
          cache_key: string
          city: string | null
          created_at: string
          data: NonNullable<Json>
          fetched_at: string
          id: string
          postal_code: string | null
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          city?: string | null
          created_at?: string
          data?: NonNullable<Json>
          fetched_at?: string
          id?: string
          postal_code?: string | null
        }
        Update: {
          cache_key?: string
          city?: string | null
          created_at?: string
          data?: NonNullable<Json>
          fetched_at?: string
          id?: string
          postal_code?: string | null
        }
        Relationships: []
      }
      makelaar_leads: {
        Row: {
          contactpersoon: string
          created_at: string
          crm_software: string | null
          email: string
          feed_url: string | null
          id: string
          kantoornaam: string
          koppeling_type: string
          opmerking: string | null
          status: string
          telefoon: string | null
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          contactpersoon: string
          created_at?: string
          crm_software?: string | null
          email: string
          feed_url?: string | null
          id?: string
          kantoornaam: string
          koppeling_type?: string
          opmerking?: string | null
          status?: string
          telefoon?: string | null
          updated_at?: string
          website?: string | null
        }
        Update: {
          contactpersoon?: string
          created_at?: string
          crm_software?: string | null
          email?: string
          feed_url?: string | null
          id?: string
          kantoornaam?: string
          koppeling_type?: string
          opmerking?: string | null
          status?: string
          telefoon?: string | null
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      missing_cities_log: {
        Row: {
          added_cities: NonNullable<Json>
          added_count: number
          id: string
          missing_cities: NonNullable<Json>
          missing_count: number
          notes: string | null
          run_at: string
          total_unique_cities: number
          triggered_by: string
        }
        ComputedFields: never
        Insert: {
          added_cities?: NonNullable<Json>
          added_count?: number
          id?: string
          missing_cities?: NonNullable<Json>
          missing_count?: number
          notes?: string | null
          run_at?: string
          total_unique_cities?: number
          triggered_by?: string
        }
        Update: {
          added_cities?: NonNullable<Json>
          added_count?: number
          id?: string
          missing_cities?: NonNullable<Json>
          missing_count?: number
          notes?: string | null
          run_at?: string
          total_unique_cities?: number
          triggered_by?: string
        }
        Relationships: []
      }
      moving_plans: {
        Row: {
          moving_date: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          moving_date?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          moving_date?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      moving_tasks: {
        Row: {
          created_at: string
          days_before: number
          done: boolean
          id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          days_before?: number
          done?: boolean
          id?: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          days_before?: number
          done?: boolean
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      nearby_amenities_cache: {
        Row: {
          cache_key: string
          data: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cache_key: string
          data: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          cache_key?: string
          data?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      neighborhood_reviews: {
        Row: {
          city: string
          comment: string | null
          cons: string | null
          created_at: string
          id: string
          is_approved: boolean
          name: string
          neighborhood: string
          pros: string | null
          rating: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city: string
          comment?: string | null
          cons?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          name: string
          neighborhood: string
          pros?: string | null
          rating: number
          user_id?: string | null
        }
        Update: {
          city?: string
          comment?: string | null
          cons?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean
          name?: string
          neighborhood?: string
          pros?: string | null
          rating?: number
          user_id?: string | null
        }
        Relationships: []
      }
      page_views: {
        Row: {
          created_at: string
          id: string
          page_url: string
          referrer: string | null
          session_id: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          page_url: string
          referrer?: string | null
          session_id: string
          user_agent?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          page_url?: string
          referrer?: string | null
          session_id?: string
          user_agent?: string | null
        }
        Relationships: []
      }
      press_generation_log: {
        Row: {
          created_at: string
          id: string
          kind: string
          message: string | null
          release_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          kind: string
          message?: string | null
          release_id?: string | null
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: string
          message?: string | null
          release_id?: string | null
          status?: string
        }
        Relationships: []
      }
      press_releases: {
        Row: {
          body: string | null
          chart: Json | null
          city_name: string | null
          city_slug: string | null
          created_at: string
          data: NonNullable<Json>
          findings: NonNullable<Json>
          fingerprint: string | null
          id: string
          kind: string
          methodology: string
          published_at: string
          reference_date: string
          sample_size: number
          slug: string
          status: string
          summary: string
          title: string
          topic: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string | null
          chart?: Json | null
          city_name?: string | null
          city_slug?: string | null
          created_at?: string
          data?: NonNullable<Json>
          findings?: NonNullable<Json>
          fingerprint?: string | null
          id?: string
          kind: string
          methodology: string
          published_at?: string
          reference_date: string
          sample_size?: number
          slug: string
          status?: string
          summary: string
          title: string
          topic?: string | null
        }
        Update: {
          body?: string | null
          chart?: Json | null
          city_name?: string | null
          city_slug?: string | null
          created_at?: string
          data?: NonNullable<Json>
          findings?: NonNullable<Json>
          fingerprint?: string | null
          id?: string
          kind?: string
          methodology?: string
          published_at?: string
          reference_date?: string
          sample_size?: number
          slug?: string
          status?: string
          summary?: string
          title?: string
          topic?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string
          display_name: string | null
          id: string
          last_login_at: string | null
          phone: string | null
          updated_at: string
          user_id: string
          welcome_sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          last_login_at?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
          welcome_sent_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          last_login_at?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
          welcome_sent_at?: string | null
        }
        Relationships: []
      }
      properties: {
        Row: {
          address_slug: string | null
          agency_id: string | null
          available_from: string | null
          bathrooms: number | null
          bedroom_estimate: number | null
          bedrooms: number | null
          build_year: number | null
          city: string
          created_at: string
          description: string | null
          energy_label: Database["public"]["Enums"]["energy_label"] | null
          facebook_posted_at: string | null
          feed_priority: number | null
          house_number: string
          id: string
          images: string[] | null
          last_checked_at: string
          latitude: number | null
          listing_type: Database["public"]["Enums"]["listing_type"]
          longitude: number | null
          neighborhood: string | null
          postal_code: string
          price: number
          property_type: Database["public"]["Enums"]["property_type"] | null
          provider_priority: number | null
          rooms: number | null
          slug: string | null
          source_raw: Json | null
          source_site: string | null
          source_url: string | null
          status: Database["public"]["Enums"]["property_status"]
          street: string
          surface_area: number | null
          title: string
          updated_at: string
          user_id: string
          views_count: number
        }
        ComputedFields: never
        Insert: {
          address_slug?: string | null
          agency_id?: string | null
          available_from?: string | null
          bathrooms?: number | null
          bedroom_estimate?: never
          bedrooms?: number | null
          build_year?: number | null
          city: string
          created_at?: string
          description?: string | null
          energy_label?: Database["public"]["Enums"]["energy_label"] | null
          facebook_posted_at?: string | null
          feed_priority?: never
          house_number: string
          id?: string
          images?: string[] | null
          last_checked_at?: string
          latitude?: number | null
          listing_type: Database["public"]["Enums"]["listing_type"]
          longitude?: number | null
          neighborhood?: string | null
          postal_code: string
          price: number
          property_type?: Database["public"]["Enums"]["property_type"] | null
          provider_priority?: never
          rooms?: number | null
          slug?: string | null
          source_raw?: Json | null
          source_site?: string | null
          source_url?: string | null
          status?: Database["public"]["Enums"]["property_status"]
          street: string
          surface_area?: number | null
          title: string
          updated_at?: string
          user_id: string
          views_count?: number
        }
        Update: {
          address_slug?: string | null
          agency_id?: string | null
          available_from?: string | null
          bathrooms?: number | null
          bedroom_estimate?: never
          bedrooms?: number | null
          build_year?: number | null
          city?: string
          created_at?: string
          description?: string | null
          energy_label?: Database["public"]["Enums"]["energy_label"] | null
          facebook_posted_at?: string | null
          feed_priority?: never
          house_number?: string
          id?: string
          images?: string[] | null
          last_checked_at?: string
          latitude?: number | null
          listing_type?: Database["public"]["Enums"]["listing_type"]
          longitude?: number | null
          neighborhood?: string | null
          postal_code?: string
          price?: number
          property_type?: Database["public"]["Enums"]["property_type"] | null
          provider_priority?: never
          rooms?: number | null
          slug?: string | null
          source_raw?: Json | null
          source_site?: string | null
          source_url?: string | null
          status?: Database["public"]["Enums"]["property_status"]
          street?: string
          surface_area?: number | null
          title?: string
          updated_at?: string
          user_id?: string
          views_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "properties_agency_id_fkey"
            columns: ["agency_id"]
            isOneToOne: false
            referencedRelation: "agencies"
            referencedColumns: ["id"]
          },
        ]
      }
      property_comments: {
        Row: {
          content: string
          created_at: string
          email: string
          id: string
          is_approved: boolean
          name: string
          property_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          email: string
          id?: string
          is_approved?: boolean
          name: string
          property_id: string
        }
        Update: {
          content?: string
          created_at?: string
          email?: string
          id?: string
          is_approved?: boolean
          name?: string
          property_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_comments_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_price_history: {
        Row: {
          changed_at: string
          id: string
          price: number | null
          property_id: string
          status: Database["public"]["Enums"]["property_status"] | null
        }
        ComputedFields: never
        Insert: {
          changed_at?: string
          id?: string
          price?: number | null
          property_id: string
          status?: Database["public"]["Enums"]["property_status"] | null
        }
        Update: {
          changed_at?: string
          id?: string
          price?: number | null
          property_id?: string
          status?: Database["public"]["Enums"]["property_status"] | null
        }
        Relationships: [
          {
            foreignKeyName: "property_price_history_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_reports: {
        Row: {
          created_at: string
          id: string
          message: string | null
          property_id: string
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          property_id: string
          reason: string
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          property_id?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_reports_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      rent_index_snapshots: {
        Row: {
          avg_price_per_m2: number | null
          avg_rent: number | null
          city_name: string
          city_slug: string
          created_at: string
          id: string
          max_rent: number | null
          median_rent: number | null
          min_rent: number | null
          sample_size: number
          snapshot_month: string
        }
        ComputedFields: never
        Insert: {
          avg_price_per_m2?: number | null
          avg_rent?: number | null
          city_name: string
          city_slug: string
          created_at?: string
          id?: string
          max_rent?: number | null
          median_rent?: number | null
          min_rent?: number | null
          sample_size?: number
          snapshot_month: string
        }
        Update: {
          avg_price_per_m2?: number | null
          avg_rent?: number | null
          city_name?: string
          city_slug?: string
          created_at?: string
          id?: string
          max_rent?: number | null
          median_rent?: number | null
          min_rent?: number | null
          sample_size?: number
          snapshot_month?: string
        }
        Relationships: []
      }
      scraped_properties: {
        Row: {
          bathrooms: number | null
          bedrooms: number | null
          city: string | null
          created_at: string
          description: string | null
          house_number: string | null
          id: string
          images: string[] | null
          last_seen_at: string | null
          listing_type: string | null
          postal_code: string | null
          price: number | null
          property_type: string | null
          published_property_id: string | null
          raw_data: Json | null
          reviewed_at: string | null
          reviewed_by: string | null
          scraper_id: string | null
          source_site: string
          source_url: string
          status: string
          street: string | null
          surface_area: number | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string | null
          created_at?: string
          description?: string | null
          house_number?: string | null
          id?: string
          images?: string[] | null
          last_seen_at?: string | null
          listing_type?: string | null
          postal_code?: string | null
          price?: number | null
          property_type?: string | null
          published_property_id?: string | null
          raw_data?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scraper_id?: string | null
          source_site: string
          source_url: string
          status?: string
          street?: string | null
          surface_area?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          bathrooms?: number | null
          bedrooms?: number | null
          city?: string | null
          created_at?: string
          description?: string | null
          house_number?: string | null
          id?: string
          images?: string[] | null
          last_seen_at?: string | null
          listing_type?: string | null
          postal_code?: string | null
          price?: number | null
          property_type?: string | null
          published_property_id?: string | null
          raw_data?: Json | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          scraper_id?: string | null
          source_site?: string
          source_url?: string
          status?: string
          street?: string | null
          surface_area?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "scraped_properties_published_property_id_fkey"
            columns: ["published_property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scraped_properties_scraper_id_fkey"
            columns: ["scraper_id"]
            isOneToOne: false
            referencedRelation: "scrapers"
            referencedColumns: ["id"]
          },
        ]
      }
      scraper_logs: {
        Row: {
          created_at: string
          duration_ms: number | null
          id: string
          message: string | null
          properties_scraped: number | null
          scraper_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_ms?: number | null
          id?: string
          message?: string | null
          properties_scraped?: number | null
          scraper_id: string
          status: string
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          id?: string
          message?: string | null
          properties_scraped?: number | null
          scraper_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "scraper_logs_scraper_id_fkey"
            columns: ["scraper_id"]
            isOneToOne: false
            referencedRelation: "scrapers"
            referencedColumns: ["id"]
          },
        ]
      }
      scrapers: {
        Row: {
          config: Json | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          last_run_at: string | null
          last_run_status: string | null
          last_scheduled_run: string | null
          name: string
          properties_found: number | null
          schedule_days: number[] | null
          schedule_interval: string
          updated_at: string
          website_url: string
        }
        ComputedFields: never
        Insert: {
          config?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          last_run_status?: string | null
          last_scheduled_run?: string | null
          name: string
          properties_found?: number | null
          schedule_days?: number[] | null
          schedule_interval?: string
          updated_at?: string
          website_url: string
        }
        Update: {
          config?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          last_run_at?: string | null
          last_run_status?: string | null
          last_scheduled_run?: string | null
          name?: string
          properties_found?: number | null
          schedule_days?: number[] | null
          schedule_interval?: string
          updated_at?: string
          website_url?: string
        }
        Relationships: []
      }
      search_alerts: {
        Row: {
          city: string | null
          created_at: string
          email_notifications: boolean
          id: string
          is_active: boolean
          last_notified_at: string | null
          listing_type: Database["public"]["Enums"]["listing_type"] | null
          max_price: number | null
          max_surface: number | null
          min_bedrooms: number | null
          min_price: number | null
          min_surface: number | null
          name: string
          property_type: Database["public"]["Enums"]["property_type"] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          created_at?: string
          email_notifications?: boolean
          id?: string
          is_active?: boolean
          last_notified_at?: string | null
          listing_type?: Database["public"]["Enums"]["listing_type"] | null
          max_price?: number | null
          max_surface?: number | null
          min_bedrooms?: number | null
          min_price?: number | null
          min_surface?: number | null
          name: string
          property_type?: Database["public"]["Enums"]["property_type"] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string | null
          created_at?: string
          email_notifications?: boolean
          id?: string
          is_active?: boolean
          last_notified_at?: string | null
          listing_type?: Database["public"]["Enums"]["listing_type"] | null
          max_price?: number | null
          max_surface?: number | null
          min_bedrooms?: number | null
          min_price?: number | null
          min_surface?: number | null
          name?: string
          property_type?: Database["public"]["Enums"]["property_type"] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      search_queries: {
        Row: {
          city: string | null
          count: number
          first_searched_at: string
          id: string
          last_searched_at: string
          listing_type: string | null
          max_price: number | null
          min_bedrooms: number | null
          property_type: string | null
          query: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          count?: number
          first_searched_at?: string
          id?: string
          last_searched_at?: string
          listing_type?: string | null
          max_price?: number | null
          min_bedrooms?: number | null
          property_type?: string | null
          query?: string | null
        }
        Update: {
          city?: string | null
          count?: number
          first_searched_at?: string
          id?: string
          last_searched_at?: string
          listing_type?: string | null
          max_price?: number | null
          min_bedrooms?: number | null
          property_type?: string | null
          query?: string | null
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      tenant_profiles: {
        Row: {
          employment: string | null
          household_size: number | null
          intro: string | null
          monthly_income: number | null
          move_in_from: string | null
          pets: boolean
          smoker: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          employment?: string | null
          household_size?: number | null
          intro?: string | null
          monthly_income?: number | null
          move_in_from?: string | null
          pets?: boolean
          smoker?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          employment?: string | null
          household_size?: number | null
          intro?: string | null
          monthly_income?: number | null
          move_in_from?: string | null
          pets?: boolean
          smoker?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      tiktok_oauth_tokens: {
        Row: {
          access_token: string
          avatar_url: string | null
          created_at: string
          display_name: string | null
          expires_at: string
          id: string
          open_id: string
          refresh_expires_at: string | null
          refresh_token: string
          scope: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          expires_at: string
          id?: string
          open_id: string
          refresh_expires_at?: string | null
          refresh_token: string
          scope?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string
          avatar_url?: string | null
          created_at?: string
          display_name?: string | null
          expires_at?: string
          id?: string
          open_id?: string
          refresh_expires_at?: string | null
          refresh_token?: string
          scope?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tiktok_posts: {
        Row: {
          caption: string | null
          error_message: string | null
          id: string
          notes: string | null
          posted_at: string
          posted_by: string | null
          property_id: string
          publish_id: string | null
          status: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          error_message?: string | null
          id?: string
          notes?: string | null
          posted_at?: string
          posted_by?: string | null
          property_id: string
          publish_id?: string | null
          status?: string
          video_url?: string | null
        }
        Update: {
          caption?: string | null
          error_message?: string | null
          id?: string
          notes?: string | null
          posted_at?: string
          posted_by?: string | null
          property_id?: string
          publish_id?: string | null
          status?: string
          video_url?: string | null
        }
        Relationships: []
      }
      traffic_daily_page: {
        Row: {
          bezoeken: number
          bron: string
          dag: string
          pagina: string
          sessies: number
        }
        ComputedFields: never
        Insert: {
          bezoeken?: number
          bron: string
          dag: string
          pagina: string
          sessies?: number
        }
        Update: {
          bezoeken?: number
          bron?: string
          dag?: string
          pagina?: string
          sessies?: number
        }
        Relationships: []
      }
      traffic_daily_source: {
        Row: {
          apparaat: string
          bezoeken: number
          bron: string
          campagne: string
          dag: string
          ref_host: string
          sessies: number
          utm_source: string
        }
        ComputedFields: never
        Insert: {
          apparaat?: string
          bezoeken?: number
          bron: string
          campagne?: string
          dag: string
          ref_host?: string
          sessies?: number
          utm_source?: string
        }
        Update: {
          apparaat?: string
          bezoeken?: number
          bron?: string
          campagne?: string
          dag?: string
          ref_host?: string
          sessies?: number
          utm_source?: string
        }
        Relationships: []
      }
      translations_cache: {
        Row: {
          created_at: string
          lang: string
          source_hash: string
          source_text: string
          translated_text: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          lang: string
          source_hash: string
          source_text: string
          translated_text: string
        }
        Update: {
          created_at?: string
          lang?: string
          source_hash?: string
          source_text?: string
          translated_text?: string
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
          role?: Database["public"]["Enums"]["app_role"]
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
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_delete_agency: { Args: { _id: string }; Returns: undefined }
      admin_list_agencies: {
        Args: Record<PropertyKey, never>
        Returns: {
          active_count: number
          city: string
          created_at: string
          email: string
          feed_last_message: string
          feed_last_status: string
          feed_last_sync_at: string
          feed_type: string
          feed_url: string
          id: string
          is_visible: boolean
          name: string
          slug: string
        }[]
      }
      admin_list_property_comments: {
        Args: { _filter?: string }
        Returns: {
          content: string
          created_at: string
          email: string
          id: string
          is_approved: boolean
          name: string
          property_city: string
          property_id: string
          property_slug: string
          property_title: string
        }[]
      }
      admin_set_agency_visible: {
        Args: { _id: string; _visible: boolean }
        Returns: undefined
      }
      admin_traffic_overview: { Args: { days?: number }; Returns: Json }
      agency_dashboard_stats: { Args: { _days?: number }; Returns: Json }
      build_address_slug: {
        Args: { _house_number: string; _postal_code: string; _street: string }
        Returns: string
      }
      bulk_update_feed_properties: { Args: { _rows: Json }; Returns: number }
      canonical_city_slug: { Args: { _name: string }; Returns: string }
      classify_traffic_source: { Args: { referrer: string }; Returns: string }
      deactivate_duplicate_properties: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      explore_map_snapshot: { Args: Record<PropertyKey, never>; Returns: Json }
      get_city_counts: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string
          count: number
        }[]
      }
      get_home_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_agency: {
        Args: Record<PropertyKey, never>
        Returns: {
          city: string | null
          created_at: string
          description: string | null
          email: string | null
          feed_last_count: number | null
          feed_last_message: string | null
          feed_last_status: string | null
          feed_last_sync_at: string | null
          feed_type: string
          feed_url: string | null
          id: string
          is_visible: boolean
          logo_url: string | null
          name: string
          owner_user_id: string
          phone: string | null
          slug: string
          updated_at: string
          website: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "agencies"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      log_agency_event: {
        Args: { _agency_id: string; _event_type: string; _property_id: string }
        Returns: undefined
      }
      log_search_query: {
        Args: {
          _city?: string
          _listing_type?: string
          _max_price?: number
          _min_bedrooms?: number
          _property_type?: string
          _query?: string
        }
        Returns: undefined
      }
      market_stats: { Args: Record<PropertyKey, never>; Returns: Json }
      market_stats_extra: { Args: Record<PropertyKey, never>; Returns: Json }
      nearby_cities: {
        Args: { p_city: string; p_limit?: number }
        Returns: {
          city: string
          km: number
          listing_count: number
        }[]
      }
      province_from_postal: { Args: { _pc: string }; Returns: string }
      rollup_traffic_daily: { Args: { days_back?: number }; Returns: undefined }
      search_properties_round_robin: {
        Args: {
          _filters?: Json
          _limit?: number
          _offset?: number
          _sort?: string
        }
        Returns: Json
      }
      sync_renthunter_batch: { Args: { _rows: Json }; Returns: number }
      verify_cron_secret: { Args: { _secret: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
      energy_label: "A++" | "A+" | "A" | "B" | "C" | "D" | "E" | "F" | "G"
      listing_type: "huur" | "koop"
      property_status: "actief" | "verhuurd" | "verkocht" | "inactief"
      property_type:
        | "appartement"
        | "huis"
        | "studio"
        | "kamer"
        | "vakantiehuis"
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
      app_role: ["admin", "user"],
      energy_label: ["A++", "A+", "A", "B", "C", "D", "E", "F", "G"],
      listing_type: ["huur", "koop"],
      property_status: ["actief", "verhuurd", "verkocht", "inactief"],
      property_type: ["appartement", "huis", "studio", "kamer", "vakantiehuis"],
    },
  },
} as const
