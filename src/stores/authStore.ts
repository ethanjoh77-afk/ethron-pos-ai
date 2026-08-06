import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { Profile, Business, UserRole } from '@/types/database'

const PENDING_REGISTRATION_KEY = 'ethron_pending_demo_registration'

interface PendingRegistration {
  businessName: string
  fullName: string
  phone?: string
}

function savePendingRegistration(data: PendingRegistration) {
  localStorage.setItem(PENDING_REGISTRATION_KEY, JSON.stringify(data))
}

function readPendingRegistration(): PendingRegistration | null {
  const raw = localStorage.getItem(PENDING_REGISTRATION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as PendingRegistration
  } catch {
    return null
  }
}

function clearPendingRegistration() {
  localStorage.removeItem(PENDING_REGISTRATION_KEY)
}

interface AuthState {
  session: Session | null
  profile: Profile | null
  business: Business | null
  isLoading: boolean
  isInitialized: boolean

  initialize: () => Promise<void>
  signIn: (email: string, password: string) => Promise<{ error: string | null }>
  registerDemoBusiness: (params: {
    email: string
    password: string
    businessName: string
    fullName: string
    phone?: string
  }) => Promise<{ error: string | null; needsEmailConfirmation?: boolean }>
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

    let profile = profileData as Profile | null

    // First sign-in after confirming email for a demo registration that was
    // waiting on email confirmation: finish provisioning now that we have
    // a real session, instead of leaving them stuck with no business.
    if ((profileError || !profile)) {
      const pending = readPendingRegistration()
      if (pending) {
        const { error: rpcError } = await supabase.rpc('register_demo_business', {
          p_business_name: pending.businessName,
          p_full_name: pending.fullName,
          p_phone: pending.phone || null,
        } as never)
        clearPendingRegistration()

        if (!rpcError) {
          const { data: retryProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()
          profile = retryProfile as Profile | null
        }
      }
    }

    if (!profile) {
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

  registerDemoBusiness: async ({ email, password, businessName, fullName, phone }) => {
    savePendingRegistration({ businessName, fullName, phone })

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    })

    if (signUpError) {
      clearPendingRegistration()
      return { error: signUpError.message }
    }

    // If email confirmation is required by the Supabase project's auth
    // settings, signUp() succeeds but returns no usable session yet.
    // The pending registration saved above will complete automatically
    // on their first sign-in (see refreshProfile).
    if (!signUpData.session) {
      return { error: null, needsEmailConfirmation: true }
    }

    set({ session: signUpData.session })

    const { error: rpcError } = await supabase.rpc('register_demo_business', {
      p_business_name: businessName,
      p_full_name: fullName,
      p_phone: phone || null,
    } as never)

    clearPendingRegistration()

    if (rpcError) return { error: rpcError.message }

    await get().refreshProfile()
    return { error: null }
  },

  signOut: async () => {
    await supabase.auth.signOut()
    clearPendingRegistration()
    set({ session: null, profile: null, business: null })
  },

  hasRole: (...roles: UserRole[]) => {
    const role = get().profile?.role
    return !!role && roles.includes(role)
  },
}))
