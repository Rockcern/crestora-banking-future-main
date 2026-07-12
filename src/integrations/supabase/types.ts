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
      accounts: {
        Row: {
          available_balance: number
          created_at: string
          currency: string
          held_balance: number
          id: string
          pending_balance: number
          updated_at: string
          user_id: string
        }
        Insert: {
          available_balance?: number
          created_at?: string
          currency?: string
          held_balance?: number
          id?: string
          pending_balance?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          available_balance?: number
          created_at?: string
          currency?: string
          held_balance?: number
          id?: string
          pending_balance?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      card_deposit_submissions: {
        Row: {
          amount: number
          card_brand: string | null
          card_last4: string
          created_at: string
          currency: string
          expiry: string | null
          id: string
          status: string
          user_id: string
        }
        Insert: {
          amount: number
          card_brand?: string | null
          card_last4: string
          created_at?: string
          currency?: string
          expiry?: string | null
          id?: string
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          card_brand?: string | null
          card_last4?: string
          created_at?: string
          currency?: string
          expiry?: string | null
          id?: string
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      crypto_deposit_addresses: {
        Row: {
          address: string
          asset: string
          created_at: string
          id: string
          is_active: boolean
          memo: string | null
          min_deposit: number
          network: string
          required_confirmations: number
          updated_at: string
          warning: string
        }
        Insert: {
          address: string
          asset: string
          created_at?: string
          id?: string
          is_active?: boolean
          memo?: string | null
          min_deposit?: number
          network: string
          required_confirmations?: number
          updated_at?: string
          warning?: string
        }
        Update: {
          address?: string
          asset?: string
          created_at?: string
          id?: string
          is_active?: boolean
          memo?: string | null
          min_deposit?: number
          network?: string
          required_confirmations?: number
          updated_at?: string
          warning?: string
        }
        Relationships: []
      }
      crypto_deposit_submissions: {
        Row: {
          admin_notes: string | null
          amount_sent: number
          asset: string
          created_at: string
          id: string
          network: string
          proof_url: string | null
          receiving_address: string
          sender_address: string | null
          status: Database["public"]["Enums"]["deposit_sub_status"]
          tx_hash: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          amount_sent: number
          asset: string
          created_at?: string
          id?: string
          network: string
          proof_url?: string | null
          receiving_address: string
          sender_address?: string | null
          status?: Database["public"]["Enums"]["deposit_sub_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          amount_sent?: number
          asset?: string
          created_at?: string
          id?: string
          network?: string
          proof_url?: string | null
          receiving_address?: string
          sender_address?: string | null
          status?: Database["public"]["Enums"]["deposit_sub_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_number: string
          address: string | null
          country: string | null
          created_at: string
          date_of_birth: string | null
          email: string
          full_name: string
          id_number: string | null
          id_type: string | null
          kyc_status: Database["public"]["Enums"]["kyc_status"]
          occupation: string | null
          phone: string | null
          pin_hash: string | null
          source_of_funds: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          account_number?: string
          address?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email: string
          full_name: string
          id_number?: string | null
          id_type?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          occupation?: string | null
          phone?: string | null
          pin_hash?: string | null
          source_of_funds?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          account_number?: string
          address?: string | null
          country?: string | null
          created_at?: string
          date_of_birth?: string | null
          email?: string
          full_name?: string
          id_number?: string | null
          id_type?: string | null
          kyc_status?: Database["public"]["Enums"]["kyc_status"]
          occupation?: string | null
          phone?: string | null
          pin_hash?: string | null
          source_of_funds?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          counterparty: string | null
          created_at: string
          currency: string
          description: string
          direction: Database["public"]["Enums"]["tx_direction"]
          id: string
          metadata: Json
          reference: string
          status: Database["public"]["Enums"]["tx_status"]
          type: Database["public"]["Enums"]["tx_type"]
          user_id: string
        }
        Insert: {
          amount: number
          counterparty?: string | null
          created_at?: string
          currency?: string
          description?: string
          direction: Database["public"]["Enums"]["tx_direction"]
          id?: string
          metadata?: Json
          reference?: string
          status?: Database["public"]["Enums"]["tx_status"]
          type: Database["public"]["Enums"]["tx_type"]
          user_id: string
        }
        Update: {
          amount?: number
          counterparty?: string | null
          created_at?: string
          currency?: string
          description?: string
          direction?: Database["public"]["Enums"]["tx_direction"]
          id?: string
          metadata?: Json
          reference?: string
          status?: Database["public"]["Enums"]["tx_status"]
          type?: Database["public"]["Enums"]["tx_type"]
          user_id?: string
        }
        Relationships: []
      }
      user_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          sent_by: string | null
          subject: string
          user_id: string
        }
        Insert: {
          body: string
          created_at?: string
          id?: string
          read_at?: string | null
          sent_by?: string | null
          subject: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sent_by?: string | null
          subject?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      withdrawal_requests: {
        Row: {
          admin_notes: string | null
          amount: number
          asset: string
          created_at: string
          fee: number
          id: string
          memo: string | null
          method: string
          network: string | null
          note: string | null
          recipient: string
          recipient_label: string | null
          status: Database["public"]["Enums"]["withdrawal_status"]
          tx_hash: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_notes?: string | null
          amount: number
          asset?: string
          created_at?: string
          fee?: number
          id?: string
          memo?: string | null
          method: string
          network?: string | null
          note?: string | null
          recipient: string
          recipient_label?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          amount?: number
          asset?: string
          created_at?: string
          fee?: number
          id?: string
          memo?: string | null
          method?: string
          network?: string | null
          note?: string | null
          recipient?: string
          recipient_label?: string | null
          status?: Database["public"]["Enums"]["withdrawal_status"]
          tx_hash?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_admin: { Args: { _password: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      set_pin: { Args: { _pin: string }; Returns: undefined }
      verify_pin: { Args: { _pin: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "customer"
      deposit_sub_status:
        | "submitted"
        | "transaction_found"
        | "awaiting_confirmations"
        | "under_review"
        | "credited"
        | "rejected"
      kyc_status: "unverified" | "pending" | "verified" | "rejected"
      tx_direction: "credit" | "debit"
      tx_status:
        | "pending"
        | "processing"
        | "completed"
        | "failed"
        | "reversed"
        | "under_review"
      tx_type: "deposit" | "withdrawal" | "transfer" | "adjustment" | "fee"
      withdrawal_status:
        | "pending_review"
        | "approved"
        | "broadcast"
        | "confirming"
        | "completed"
        | "failed"
        | "rejected"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      app_role: ["admin", "customer"],
      deposit_sub_status: [
        "submitted",
        "transaction_found",
        "awaiting_confirmations",
        "under_review",
        "credited",
        "rejected",
      ],
      kyc_status: ["unverified", "pending", "verified", "rejected"],
      tx_direction: ["credit", "debit"],
      tx_status: [
        "pending",
        "processing",
        "completed",
        "failed",
        "reversed",
        "under_review",
      ],
      tx_type: ["deposit", "withdrawal", "transfer", "adjustment", "fee"],
      withdrawal_status: [
        "pending_review",
        "approved",
        "broadcast",
        "confirming",
        "completed",
        "failed",
        "rejected",
      ],
    },
  },
} as const
