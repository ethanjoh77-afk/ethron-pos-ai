import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Profile, Business, UserRole } from '@/types/database'

interface AuthState {
  session: Session | null
  profile: Profile | null
  business: Business | null
  isLoading: boolean
  isInitialized: boolean

  initialize: () => Promise<void>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  signOut: () => Promise<void>
  hasRole: (...roles: UserRole[]) => boolean
  refreshProfile: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  business: null,
  isLoading: true,
  isInitialized: false,

  initialize: async () => {
    set({ isLoading: true })

    const { data: { session } } = await supabase.auth.getSession()
    set({ session })

    if (session?.user) {
      await get().refreshProfile()
    }

    supabase.auth.onAuthStateChange(async (_event, newSession) => {
      set({ session: newSession })
      if (newSession?.user) {
        await get().refreshProfile()
      } else {
        set({ profile: null, business: null })
      }
    })

    set({ isLoading: false, isInitialized: true })
  },

  refreshProfile: async () => {
    const userId = get().session?.user.id
    if (!userId) return

    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    const profile = profileData as Profile | null

    if (profileError || !profile) {
      set({ profile: null, business: null })
      return
    }

    set({ profile })

    if (profile.business_id) {
      const { data: businessData } = await supabase
        .from('businesses')
        .select('*')
        .eq('id', profile.business_id)
        .single()

      set({ business: (businessData as Business | null) ?? null })
    }
  },

  signIn: async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { error: error.message }
    await get().refreshProfile()
    return { error: null }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    set({ session: null, profile: null, business: null })
  },

  hasRole: (...roles: UserRole[]) => {
    const role = get().profile?.role
    return !!role && roles.includes(role)
  },
}))
