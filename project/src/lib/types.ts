export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string
          email: string
          avatar_url: string | null
          bio: string | null
          theme_preference: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name: string
          email: string
          avatar_url?: string | null
          bio?: string | null
          theme_preference?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string
          email?: string
          avatar_url?: string | null
          bio?: string | null
          theme_preference?: string
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          description: string
          icon: string
          color: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          description: string
          icon: string
          color: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          description?: string
          icon?: string
          color?: string
          created_at?: string
        }
      }
      uploads: {
        Row: {
          id: string
          user_id: string
          category_id: string
          title: string
          description: string
          file_url: string
          file_type: string
          file_size: number
          thumbnail_url: string | null
          tags: string[]
          views_count: number
          downloads_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id: string
          title: string
          description: string
          file_url: string
          file_type: string
          file_size: number
          thumbnail_url?: string | null
          tags?: string[]
          views_count?: number
          downloads_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string
          title?: string
          description?: string
          file_url?: string
          file_type?: string
          file_size?: number
          thumbnail_url?: string | null
          tags?: string[]
          views_count?: number
          downloads_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      comments: {
        Row: {
          id: string
          upload_id: string
          user_id: string
          content: string
          parent_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          upload_id: string
          user_id: string
          content: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          upload_id?: string
          user_id?: string
          content?: string
          parent_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      saved_resources: {
        Row: {
          id: string
          user_id: string
          upload_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          upload_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          upload_id?: string
          created_at?: string
        }
      }
      resource_views: {
        Row: {
          id: string
          user_id: string
          upload_id: string
          viewed_at: string
        }
        Insert: {
          id?: string
          user_id: string
          upload_id: string
          viewed_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          upload_id?: string
          viewed_at?: string
        }
      }
      discussions: {
        Row: {
          id: string
          user_id: string
          category_id: string
          title: string
          content: string
          replies_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id: string
          title: string
          content: string
          replies_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string
          title?: string
          content?: string
          replies_count?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Upload = Database['public']['Tables']['uploads']['Row'];
export type Comment = Database['public']['Tables']['comments']['Row'];
export type Discussion = Database['public']['Tables']['discussions']['Row'];
