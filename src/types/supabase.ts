export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string | null
          full_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email?: string | null
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          full_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "users_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "auth.users"
            referencedColumns: ["id"]
          },
        ]
      }
      resumes: {
        Row: {
          id: string
          user_id: string
          title: string
          template_id: string
          theme_mode: string
          first_name: string | null
          last_name: string | null
          headline: string | null
          location: string | null
          website: string | null
          phone: string | null
          email: string | null
          professional_summary: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string
          template_id?: string
          theme_mode?: string
          first_name?: string | null
          last_name?: string | null
          headline?: string | null
          location?: string | null
          website?: string | null
          phone?: string | null
          email?: string | null
          professional_summary?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          template_id?: string
          theme_mode?: string
          first_name?: string | null
          last_name?: string | null
          headline?: string | null
          location?: string | null
          website?: string | null
          phone?: string | null
          email?: string | null
          professional_summary?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "resumes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      experiences: {
        Row: {
          id: string
          resume_id: string
          company: string
          role: string
          location: string | null
          start_date: string | null
          end_date: string | null
          is_current: boolean
          summary: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          resume_id: string
          company: string
          role: string
          location?: string | null
          start_date?: string | null
          end_date?: string | null
          is_current?: boolean
          summary?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          resume_id?: string
          company?: string
          role?: string
          location?: string | null
          start_date?: string | null
          end_date?: string | null
          is_current?: boolean
          summary?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "experiences_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      educations: {
        Row: {
          id: string
          resume_id: string
          school: string
          degree: string | null
          field_of_study: string | null
          location: string | null
          start_date: string | null
          end_date: string | null
          grade: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          resume_id: string
          school: string
          degree?: string | null
          field_of_study?: string | null
          location?: string | null
          start_date?: string | null
          end_date?: string | null
          grade?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          resume_id?: string
          school?: string
          degree?: string | null
          field_of_study?: string | null
          location?: string | null
          start_date?: string | null
          end_date?: string | null
          grade?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "educations_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
      skills: {
        Row: {
          id: string
          resume_id: string
          skill: string
          level: string | null
          category: string | null
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          resume_id: string
          skill: string
          level?: string | null
          category?: string | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          resume_id?: string
          skill?: string
          level?: string | null
          category?: string | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "skills_resume_id_fkey"
            columns: ["resume_id"]
            isOneToOne: false
            referencedRelation: "resumes"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      set_updated_at: {
        Args: Record<string, never>
        Returns: undefined
      }
      handle_new_user: {
        Args: Record<string, never>
        Returns: undefined
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"]
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"]
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"]
