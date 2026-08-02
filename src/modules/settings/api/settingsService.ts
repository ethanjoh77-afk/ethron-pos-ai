import { supabase } from '@/lib/supabase'
import type { Business, Profile, UserRole } from '@/types/database'

export interface BusinessUpdateInput {
  name?: string
  tin_vrn?: string | null
  phone?: string | null
  email?: string | null
  address?: string | null
  currency?: string
  tax_rate?: number
  default_language?: 'en' | 'sw'
  logo_url?: string | null
}

export interface CreateEmployeeInput {
  email: string
  password: string
  full_name: string
  phone?: string
  role: UserRole
}

export const settingsService = {
  async updateBusiness(businessId: string, input: BusinessUpdateInput): Promise<Business> {
    const { data, error } = await supabase
      .from('businesses')
      .update(input as never)
      .eq('id', businessId)
      .select('*')
      .single()

    if (error) throw error
    return data as unknown as Business
  },

  async listTeamMembers(businessId: string): Promise<Profile[]> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('business_id', businessId)
      .order('created_at', { ascending: true })

    if (error) throw error
    return (data as unknown as Profile[]) ?? []
  },

  async createEmployee(input: CreateEmployeeInput): Promise<Profile> {
    const { data, error } = await supabase.functions.invoke('create-employee', {
      body: input,
    })

    if (error) throw error
    if (data?.error) throw new Error(data.error)
    return data.profile as Profile
  },
}