// https://medium.com/@0xJad/manage-authentication-state-in-react-with-authcontext-2d3129eac92b

import type { Session, User } from "@supabase/supabase-js"
import {
  createContext,
  useState,
  type ReactNode,
  useEffect,
  useContext,
} from "react"
import { supabase } from "@/lib/supabaseClient.ts"

type AuthContextValue = {
  session: Session | null,
  user: User | null,
  loading: boolean
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  return (
    <AuthContext.Provider value={{ session, user: session?.user ?? null, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}