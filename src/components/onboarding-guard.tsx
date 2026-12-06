import { useAuth } from "@/AuthContext.tsx"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient.ts"

export function OnboardingGuard() {
  const { session, loading } = useAuth()
  const location = useLocation()
  const userId = session?.user?.id

  const [profile, setProfile] = useState<{
    userId: string
    path: string
    onboarding_completed: boolean
  } | null>(null)
  const [error, setError] = useState<{
    userId: string
    path: string
    message: string
  } | null>(null)

  useEffect(() => {
    if (loading) return

    if (!userId) return

    let active = true

    void supabase
      .from("profiles")
      .select("onboarding_completed")
      .eq("id", userId)
      .single()
      .then(({ data, error }) => {
        if (!active) return

        if (error) {
          setError({
            userId,
            path: location.pathname,
            message: error.message,
          })
          return
        }

        setError(null)
        setProfile({
          userId,
          path: location.pathname,
          onboarding_completed: data.onboarding_completed,
        })
      })

    return () => {
      active = false
    }
  }, [loading, userId, location.pathname])

  if (loading) return null
  if (!session) return <Outlet />

  if (error && error?.userId === userId && error.path === location.pathname) {
    return <p>Error: {error.message}</p>
  }

  if (!profile || profile.userId !== userId || profile.path !== location.pathname) {
    return null
  }

  if (!profile?.onboarding_completed && location.pathname !== "/onboarding") {
    return <Navigate to={`/onboarding`} state={{ from: location }} replace />
  }

  if (profile?.onboarding_completed && location.pathname === "/onboarding") {
    return <Navigate to={location.state?.from || "/"} replace />
  }

  return <Outlet />
}